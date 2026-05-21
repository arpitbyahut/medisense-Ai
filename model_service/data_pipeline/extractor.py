import os
from datasets import load_dataset

def harvest_full_medical_data(subset_name="chatdoctor-icliniq", raw_out_dir="../source_knowledge"):
    """
    Downloads and streams the ENTIRE dataset from Hugging Face, 
    safely handling varying split names ('train' vs 'test') across subsets.
    """
    os.makedirs(raw_out_dir, exist_ok=True)
    print(f"\n[DATA PIPELINE] Connecting to Hugging Face to harvest FULL database: {subset_name}...")
    
    dataset_stream = None
    # Dynamic Split Check Loop to bypass Hugging Face naming variations
    for split_candidate in ["train", "test"]:
        try:
            dataset_stream = load_dataset(
                "lavita/medical-qa-datasets", 
                subset_name, 
                split=split_candidate, 
                streaming=True
            )
            print(f"[DATA PIPELINE] Successfully initialized stream using split: '{split_candidate}'")
            break  # Stop checking splits once a working one is found
        except Exception:
            continue  # Try the next split candidate if this one fails
            
    if dataset_stream is None:
        print("[CRITICAL ERROR] Failed fetching dataset stream. Neither 'train' nor 'test' splits are available.")
        return False

    print("[DATA PIPELINE] Streaming and writing full dataset chunks to disk...")
    
    file_batch_index = 1
    max_records_per_file = 2000  
    aggregated_text_buffer = ""
    total_processed = 0
    
    for record in dataset_stream:
        patient_query = record.get('input') or record.get('instruction') or ""
        clinical_resolution = record.get('output') or ""
        
        patient_query = " ".join(str(patient_query).split())
        clinical_resolution = " ".join(str(clinical_resolution).split())
        
        aggregated_text_buffer += f"PATIENT_CASE_ENTRY:\n[SYMPTOMS]: {patient_query}\n"
        aggregated_text_buffer += f"[CLINICAL_DIAGNOSIS_AND_ACTION]: {clinical_resolution}\n"
        aggregated_text_buffer += "===[END_OF_RECORD]===\n\n"
        
        total_processed += 1
        
        # Write batch to disk when the limit is hit
        if total_processed % max_records_per_file == 0:
            target_output_path = f"{raw_out_dir}/lavita_{subset_name}_full_batch_{file_batch_index}.txt"
            with open(target_output_path, "w", encoding="utf-8") as text_file:
                text_file.write(aggregated_text_buffer)
            
            print(f"   [Processed: {total_processed} records] Saved: {target_output_path}")
            aggregated_text_buffer = ""
            file_batch_index += 1
            
    # Clean up the trailing buffer remaining at the very end
    if aggregated_text_buffer:
        target_output_path = f"{raw_out_dir}/lavita_{subset_name}_full_batch_{file_batch_index}.txt"
        with open(target_output_path, "w", encoding="utf-8") as text_file:
            text_file.write(aggregated_text_buffer)
        print(f"   [Final Batch] Saved: {target_output_path}")

    print(f"[DATA PIPELINE] Completed! Total records harvested and structured: {total_processed}")
    return True

if __name__ == "__main__":
    harvest_full_medical_data()