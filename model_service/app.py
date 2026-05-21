import os
import sys
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS

from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("MediSenseProductionAPI")

app = Flask(__name__)

CORS(app, resources={r"/api/*": {"origins": "*"}})

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_STORAGE_DIR = os.path.join(BASE_DIR, "database", "vector_store")

rag_chain = None

def load_production_rag_system():
    """
    Loads and maps the pre-compiled vector indexes instantly.
    Fails explicitly if the index cache does not exist to protect worker startup.
    """
    global rag_chain
    
    if not os.path.exists(DB_STORAGE_DIR) or not os.listdir(DB_STORAGE_DIR):
        logger.critical("PRODUCTION ERROR: Vector database cache directory is completely missing or empty! System boot halted.")
        sys.exit(1)

    logger.info("Initializing vector embeddings loader engine...")
    embedding_generator = OllamaEmbeddings(model="nomic-embed-text")
    
    logger.info("Loading established database cache maps directly into RAM...")
    vector_db_index = Chroma(
        persist_directory=DB_STORAGE_DIR,
        embedding_function=embedding_generator
    )

    retriever_engine = vector_db_index.as_retriever(search_kwargs={"k": 2})
    
    logger.info("Linking downstream LLM execution layer (gemma:2b)...")
    local_brain = ChatOllama(model="gemma:2b", temperature=0.1)

    structured_clinical_template = """You are MediSense AI, an advanced medical QA assistant. Your job is to synthesize a helpful answer using ONLY the provided medical context chunks.

    CRITICAL INSTRUCTIONS:
    1. Use the provided context chunks to explain the medical concepts requested by the user. You are allowed to summarize, list, and synthesize the details in the context to form a helpful, clear response.
    2. Maintain a professional, empathetic, and clinical tone.
    3. STRICT CONSTRAINT: If the user query is completely non-medical (e.g., programming, general trivia, mechanical fixes) OR if the provided context is completely empty and unhelpful, you MUST reply with this exact phrase and nothing else:
    "I cannot find a verified answer to this question in my medical database. Please consult a physical doctor."

    [VERIFIED MEDICAL CONTEXT]:
    {context}

    [PATIENT INQUIRY]: {question}
    [CLINICAL RESPONSE]:
    """
    
    safety_prompt_matrix = ChatPromptTemplate.from_template(structured_clinical_template)

    def context_merger(retrieved_fragments):
        return "\n\n".join(node.page_content for node in retrieved_fragments)

    compiled_chain = (
        {
            "context": retriever_engine | context_merger, 
            "question": RunnablePassthrough()
        }
        | safety_prompt_matrix
        | local_brain
        | StrOutputParser()
    )
    
    logger.info("Production RAG Pipeline Architecture loaded securely.")
    return compiled_chain


@app.route('/api/health', methods=['GET'])
def health_check():
    """Liveness/Readiness probe endpoint for Kubernetes, ECS, or monitoring proxies."""
    if rag_chain is None:
        return jsonify({"status": "unhealthy", "reason": "Pipeline uninitialized"}), 503
    return jsonify({"status": "healthy", "engine": "MediSense Core Online"}), 200


@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    global rag_chain
    
    if not rag_chain:
        return jsonify({"error": "Service is warming up or temporarily unavailable."}), 503

    data = request.get_json(silent=True)
    if not data or 'message' not in data:
        return jsonify({"error": "Malformed request. Missing 'message' key in JSON body."}), 400
        
    user_query = str(data['message']).strip()
    if not user_query:
        return jsonify({"error": "Empty strings are rejected."}), 400

    try:
        logger.info(f"Processing transaction payload sequence (Length: {len(user_query)} chars)")
        bot_response = rag_chain.invoke(user_query)
        return jsonify({"reply": bot_response.strip()})
    except Exception as e:
        logger.error(f"Internal Pipeline Transaction Failure: {str(e)}", exc_info=True)
        return jsonify({"error": "An engine exception occurred while evaluating down-stream data maps."}), 500


# Warm up pipeline instantly on runtime thread import
rag_chain = load_production_rag_system()