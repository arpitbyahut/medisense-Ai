import os
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma

def compile_production_database():
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    DATA_DIR = os.path.join(BASE_DIR, "source_knowledge")
    DB_STORAGE_DIR = os.path.join(BASE_DIR, "database", "vector_store")

    print("[BUILDER] Launching production vector ingestion script...")
    
    if not os.path.exists(DATA_DIR) or not os.listdir(DATA_DIR):
        print("[CRITICAL] Error: No text assets found in 'source_knowledge/'. Build halted.")
        return

    loader = DirectoryLoader(DATA_DIR, glob="*.txt", loader_cls=TextLoader, loader_kwargs={"encoding": "utf-8"})
    loaded_docs = loader.load()
        
    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    chunked_nodes = splitter.split_documents(loaded_docs)
    print(f"[BUILDER] Extracted {len(chunked_nodes)} text documents.")

    embedding_generator = OllamaEmbeddings(model="nomic-embed-text")
    
    print(f"[BUILDER] Transforming blocks into vector matrices at: {DB_STORAGE_DIR}...")
    vector_db_index = Chroma(
        persist_directory=DB_STORAGE_DIR,
        embedding_function=embedding_generator
    )
    
    # Batch add records natively 
    batch_size = 200
    for i in range(0, len(chunked_nodes), batch_size):
        batch = chunked_nodes[i:i + batch_size]
        vector_db_index.add_documents(batch)
        print(f"   -> Progress: {((i+len(batch))/len(chunked_nodes))*100:.2f}% complete")

    print("[BUILDER] Production Database built and sealed successfully.")

if __name__ == "__main__":
    compile_production_database()