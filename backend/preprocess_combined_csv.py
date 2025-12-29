import pandas as pd

def preprocess_csv(file_path):
    # Load the CSV file into a DataFrame
    df = pd.read_csv(file_path, header=None)

    # Extract the ticker from the first row
    ticker = df.iloc[0, 1]  # Assuming the ticker is in the second column of the first row

    # Add column names
    df.columns = ['Date', 'Close', 'High', 'Low', 'Open', 'Volume']  # Adjusted to 6 columns

    # Add a 'Symbol' column with the extracted ticker
    df['Symbol'] = ticker

    # Drop any rows with missing values
    df.dropna(inplace=True)

    # Convert 'Date' column to datetime format, skipping the first row
    df['Date'] = pd.to_datetime(df['Date'], errors='coerce')

    # Drop rows where date conversion failed (NaN values)
    df.dropna(subset=['Date'], inplace=True)

    # Ensure numeric columns are of the correct type
    numeric_columns = ['Close', 'High', 'Low', 'Open', 'Volume']
    for column in numeric_columns:
        df[column] = pd.to_numeric(df[column], errors='coerce')

    # Drop rows where numeric conversion failed (NaN values)
    df.dropna(subset=numeric_columns, inplace=True)

    # Sort the DataFrame by date
    df.sort_values(by='Date', inplace=True)

    # Reset index after preprocessing
    df.reset_index(drop=True, inplace=True)

    # Save the preprocessed DataFrame to a new CSV file
    preprocessed_file_path = file_path.replace('.csv', '_preprocessed.csv')
    df.to_csv(preprocessed_file_path, index=False)
    print(f"Preprocessed CSV saved to {preprocessed_file_path}")


def preprocess_combined_csv(file_path):
    # Load the combined CSV file into a DataFrame with specified column names
    df = pd.read_csv(file_path, names=['Date', 'Close', 'High', 'Low', 'Open', 'Volume', 'Symbol'], header=0)

    # Drop any rows with missing values
    df.dropna(inplace=True)

    # Convert 'Date' column to datetime format
    df['Date'] = pd.to_datetime(df['Date'], errors='coerce')

    # Drop rows where date conversion failed (NaN values)
    df.dropna(subset=['Date'], inplace=True)

    # Ensure numeric columns are of the correct type
    numeric_columns = ['Close', 'High', 'Low', 'Open', 'Volume']
    for column in numeric_columns:
        df[column] = pd.to_numeric(df[column], errors='coerce')

    # Drop rows where numeric conversion failed (NaN values)
    df.dropna(subset=numeric_columns, inplace=True)

    # Sort the DataFrame by date
    df.sort_values(by='Date', inplace=True)

    # Reset index after preprocessing
    df.reset_index(drop=True, inplace=True)

    # Save the preprocessed DataFrame to a new CSV file
    preprocessed_file_path = file_path.replace('.csv', '_preprocessed.csv')
    df.to_csv(preprocessed_file_path, index=False)
    print(f"Preprocessed CSV saved to {preprocessed_file_path}")

# Define the file path for the combined CSV
file_path = r'C:\Users\smani\OneDrive\Documents\combined_file.csv'

# Call the function to preprocess the combined CSV file
preprocess_combined_csv(file_path)