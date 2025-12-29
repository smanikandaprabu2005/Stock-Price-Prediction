import os
import pandas as pd

def combine_csv_files(input_directory, output_file):
    # List all CSV files in the directory
    csv_files = [f for f in os.listdir(input_directory) if f.endswith('.csv')]
    
    # Initialize an empty DataFrame to hold combined data
    combined_df = pd.DataFrame()
    
    # Loop through each file and append its data to the combined DataFrame
    for file in csv_files:
        file_path = os.path.join(input_directory, file)
        df = pd.read_csv(file_path)
        
        # Extract the ticker from the file name or content
        ticker = file.split('.')[0]  # Assuming the ticker is part of the file name
        
        # Add a 'Symbol' column with the extracted ticker
        df['Symbol'] = ticker
        
        combined_df = pd.concat([combined_df, df], ignore_index=True)
    
    # Save the combined DataFrame to a new CSV file
    # Change the directory to a location with write permissions
    output_file = r'C:\Users\smani\OneDrive\Documents\combined_file.csv'
    combined_df.to_csv(output_file, index=False)
    print(f"Combined CSV saved to {output_file}")

# Define the input directory and output file path
input_directory = r'c:\Users\smani\Videos\stock market app - Copy\backend\data_last_5_years'
output_file = r'c:\Users\smani\Videos\stock market app - Copy\backend\combined_file.csv'

# Call the function to combine CSV files
combine_csv_files(input_directory, output_file)