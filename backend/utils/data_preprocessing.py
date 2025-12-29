import pandas as pd

def prepare_data_for_model(data):
    # Generate previous day features
    data['Prev Close'] = data['Close'].shift(1)
    data['Prev Volume'] = data['Volume'].shift(1)
    
    # Drop rows with NaN values
    data.dropna(inplace=True)
    
    # Target variable: next day's closing price
    data['Target'] = data['Close'].shift(-1)
    data.dropna(inplace=True)

    # Features and target
    X = data[['Prev Close', 'Prev Volume']]
    y = data['Target']
    
    return X, y
