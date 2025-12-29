import yfinance as yf

# Try different variations
print(yf.download("ADANIENT.NS", period="1mo"))      # NSE
print(yf.download("ADANIENT.BO", period="1mo"))      # BSE
print(yf.download("ADANIENT", period="1mo"))   

"""import lightgbm as lgb
import yfinance as yf
import pandas as pd
from sklearn.model_selection import train_test_split
import os

def train_lightgbm_model():
    # Fetch 1 year data for training
    data = yf.download('AAPL', period='25y', auto_adjust=False)

    # Feature Engineering
    data['Open-Low'] = data['Open'] - data['Low']
    data['High-Low'] = data['High'] - data['Low']
    data['Close-Open'] = data['Close'] - data['Open']
    data['Volume'] = data['Volume'].shift(1).fillna(0)

    data.dropna(inplace=True)

    X = data[['Open', 'High', 'Low', 'Close-Open', 'Volume']]
    y = data['Close']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = lgb.LGBMRegressor()
    model.fit(X_train, y_train)

    # Save model
    os.makedirs('./model', exist_ok=True)
    model.booster_.save_model('./model/lightgbm_model.txt', num_iteration=model.best_iteration_)
    print("✅ Model trained and saved at './model/lightgbm_model.txt'")

if __name__ == '__main__':
    train_lightgbm_model()
"""

"""


import yfinance as yf
import pandas as pd
import lightgbm as lgb
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.model_selection import GridSearchCV


def create_features(df):
    df['Date'] = pd.to_datetime(df['Date'])
    df['Days'] = df['Date'].map(pd.Timestamp.toordinal)
    df['DayOfWeek'] = df['Date'].dt.dayofweek
    df['RollingClose5'] = df['Close'].rolling(window=5).mean().fillna(method='bfill')
    df['RollingClose10'] = df['Close'].rolling(window=10).mean().fillna(method='bfill')
    return df

def evaluate_model(model, X_test, y_test):
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    print("\n📊 Model Evaluation on Test Set:")
    print(f"✅ MSE: {mse:.4f}")
    print(f"✅ RMSE: {rmse:.4f}")
    print(f"✅ MAE: {mae:.4f}")
    print(f"✅ R² Score: {r2:.4f}\n")

def generate_future_data(last_row, model, days):
    future_data = []
    prev_predicted_close = last_row['Close']

    for i in range(1, days + 1):
        date = last_row['Date'] + pd.Timedelta(days=i)
        drift = 0.002 * i  # Slight upward drift
        volume_drift = 0.001 * i
        dow = date.dayofweek

        # Apply drift
        open_val = last_row['Open'] * (1 + drift)
        high_val = last_row['High'] * (1 + drift)
        low_val = last_row['Low'] * (1 + drift)
        volume_val = last_row['Volume'] * (1 + volume_drift)

        # Use updated rolling logic
        rolling_close_5 = (prev_predicted_close + last_row['RollingClose5'] * 5) / 6
        rolling_close_10 = (prev_predicted_close + last_row['RollingClose10'] * 10) / 11

        row = {
            'Days': last_row['Days'] + i,
            'Open': open_val,
            'High': high_val,
            'Low': low_val,
            'Volume': volume_val,
            'DayOfWeek': dow,
            'RollingClose5': rolling_close_5,
            'RollingClose10': rolling_close_10,
        }

        pred = model.predict(pd.DataFrame([row]))[0]
        prev_predicted_close = pred
        row['Date'] = date
        future_data.append({
            "Date": date.strftime('%Y-%m-%d'),
            "PredictedClose": round(pred, 2)
        })

    return future_data



def predict_stock_price(ticker, days):
    try:
        df = yf.Ticker(ticker).history(period="5y", interval="1d")

        if df.empty:
            print(f"⚠️ No data returned for {ticker}")
            return []

        df.dropna(inplace=True)
        df.reset_index(inplace=True)
        df = create_features(df)

        features = ['Days', 'Open', 'High', 'Low', 'Volume', 'DayOfWeek', 'RollingClose5', 'RollingClose10']
        X = df[features]
        y = df['Close']

        # Split for evaluation
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
        
        model = lgb.LGBMRegressor(
            n_estimators=1000,
            learning_rate=0.1,
            max_depth=10,
            subsample=0.8,
            colsample_bytree=0.8,
            lambda_l1=0.1,
            lambda_l2=0.1
        )
        model.fit(X_train, y_train)

        # Evaluation
        evaluate_model(model, X_test, y_test)

        # Re-train on full data
        model.fit(X, y)
        last_row = df.iloc[-1]

        return generate_future_data(last_row, model, days)

    except Exception as e:
        print(f"Prediction error: {e}")
        return []
"""


"""
xg boost
import yfinance as yf
import pandas as pd
import xgboost as xgb
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

def predict_stock_price(ticker, days):
    try:
        # Fetch data for the last 2 years
        df = yf.Ticker(ticker).history(period="25y", interval="1d")

        if df.empty:
            print(f"⚠️ No data returned for {ticker}")
            return []

        df = df.dropna()
        df.reset_index(inplace=True)

        # Feature Engineering
        df['Date'] = pd.to_datetime(df['Date'])
        df['Days'] = df['Date'].map(pd.Timestamp.toordinal)
        df['DayOfWeek'] = df['Date'].dt.dayofweek
        df['RollingClose5'] = df['Close'].rolling(window=5).mean().fillna(method='bfill')
        df['RollingClose10'] = df['Close'].rolling(window=10).mean().fillna(method='bfill')

        features = ['Days', 'Open', 'High', 'Low', 'Volume', 'DayOfWeek', 'RollingClose5', 'RollingClose10']
        X = df[features]
        y = df['Close']

        # Split into train and test sets for evaluation
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)

        # Train the model using XGBoost
        model = xgb.XGBRegressor(
            n_estimators=1000,
            learning_rate=0.05,
            max_depth=7,
            subsample=0.8,
            colsample_bytree=0.8,
            reg_alpha=0.1,
            reg_lambda=0.1
        )
        model.fit(X_train, y_train)

        # Evaluate the model
        y_pred = model.predict(X_test)
        mse = mean_squared_error(y_test, y_pred)
        rmse = np.sqrt(mse)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)

        print(f"\n📊 Model Evaluation on Test Set:")
        print(f"✅ MSE: {mse:.4f}")
        print(f"✅ RMSE: {rmse:.4f}")
        print(f"✅ MAE: {mae:.4f}")
        print(f"✅ R² Score: {r2:.4f}\n")

        # Re-train the model on full data for future prediction
        model.fit(X, y)

        # Use the last row to predict the next 'n' days
        last_row = df.iloc[-1]
        future_data = []
        prev_predicted_close = last_row['Close']

        for i in range(1, days + 1):
            date = last_row['Date'] + pd.Timedelta(days=i)
            dow = date.dayofweek
            drift = 0.002 * i  # 0.2% per day drift

            # Apply slight drift to features
            open_val = last_row['Open'] * (1 + drift)
            high_val = last_row['High'] * (1 + drift)
            low_val = last_row['Low'] * (1 + drift)
            volume_val = last_row['Volume'] * (1 + (0.001 * i))

            # Use predicted close for rolling averages
            rolling_close_5 = (prev_predicted_close * 5 + last_row['RollingClose5']) / 6
            rolling_close_10 = (prev_predicted_close * 10 + last_row['RollingClose10']) / 11

            row = {
                'Days': last_row['Days'] + i,
                'Open': open_val,
                'High': high_val,
                'Low': low_val,
                'Volume': volume_val,
                'DayOfWeek': dow,
                'RollingClose5': rolling_close_5,
                'RollingClose10': rolling_close_10,
            }
            future_data.append(row)

            # Predict and update previous predicted close
            df_future = pd.DataFrame([row])
            pred = model.predict(df_future)[0]
            prev_predicted_close = pred

        # Prepare the result with the predictions
        result = [
            {
                "Date": (last_row['Date'] + pd.Timedelta(days=i)).strftime('%Y-%m-%d'),
                "PredictedClose": round(float(model.predict(pd.DataFrame([future_data[i - 1]]))[0]), 2)
            }
            for i in range(1, days + 1)
        ]

        return result

    except Exception as e:
        print(f"Prediction error: {e}")
        return []
"""
"""
import os
import pandas as pd
import lightgbm as lgb
import joblib
from datetime import timedelta
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

CACHE_DIR = 'cached_data'
DATA_DIR = 'data'

os.makedirs(CACHE_DIR, exist_ok=True)


def fetch_and_store_data(ticker, period="25y", interval="1d"):
    file_path = os.path.join(DATA_DIR, f'{ticker}_{period}_{interval}.csv')
    cached_path = os.path.join(CACHE_DIR, f'{ticker}_{period}_{interval}.csv')

    if not os.path.exists(file_path):
        print(f"❌ {file_path} not found.")
        return None

    
    data = pd.read_csv(file_path, parse_dates=['Date'])
    data['Date'] = pd.to_datetime(data['Date'], utc=True, errors='coerce')
    data = data.dropna(subset=['Date', 'Open', 'High', 'Low', 'Close', 'Volume'])


    data.to_csv(cached_path, index=False)
    print(f"✅ Loaded {ticker} from local file and cached.")
    return data


def train_model(ticker, period="25y", interval="1d"):
    data = fetch_and_store_data(ticker, period, interval)
    if data is None:
        return None

    data['Date'] = pd.to_datetime(data['Date'], errors='coerce', utc=True)
    data = data.dropna(subset=['Date'])  # 🛠️ Drop rows where Date could not be parsed
    data = data.sort_values('Date')

    data['Days'] = data['Date'].map(pd.Timestamp.toordinal)
    data['DayOfWeek'] = data['Date'].dt.dayofweek
    data['RollingClose5'] = data['Close'].rolling(5).mean().bfill()
    data['RollingClose10'] = data['Close'].rolling(10).mean().bfill()

    features = ['Days', 'Open', 'High', 'Low', 'Volume', 'DayOfWeek', 'RollingClose5', 'RollingClose10']
    X = data[features]
    y = data['Close']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)

    model = lgb.LGBMRegressor(
        n_estimators=1000,
        learning_rate=0.05,
        max_depth=7,
        subsample=0.8,
        colsample_bytree=0.8,
        lambda_l1=0.1,
        lambda_l2=0.1
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    print("\n📊 Model Evaluation:")
    print(f"✅ MSE: {mean_squared_error(y_test, y_pred):.4f}")
    print(f"✅ RMSE: {mean_squared_error(y_test, y_pred, squared=False):.4f}")
    print(f"✅ MAE: {mean_absolute_error(y_test, y_pred):.4f}")
    print(f"✅ R² Score: {r2_score(y_test, y_pred):.4f}")

    model_path = os.path.join(CACHE_DIR, f'{ticker}_model.pkl')
    try:
        joblib.dump(model, model_path)
        print(f"✅ Model saved to {model_path}")
    except Exception as e:
        print("❌ Failed to save model:", e)

    
    print(f"✅ Model saved to {model_path}")
    return model


def load_model_and_predict(ticker, days=7):
    model_path = os.path.join(CACHE_DIR, f'{ticker}_model.pkl')
    data_path = os.path.join(CACHE_DIR, f'{ticker}_25y_1d.csv')

    if not os.path.exists(model_path) or not os.path.exists(data_path):
        print("❌ Model or data file not found.")
        return None

    model = joblib.load(model_path)
    data = pd.read_csv(data_path, parse_dates=['Date'])

    data['Date'] = pd.to_datetime(data['Date'], errors='coerce', utc=True)
    data = data.dropna(subset=['Date'])
    data = data.sort_values('Date')

    data['Days'] = data['Date'].map(pd.Timestamp.toordinal)
    data['DayOfWeek'] = data['Date'].dt.dayofweek
    data['RollingClose5'] = data['Close'].rolling(5).mean().bfill()
    data['RollingClose10'] = data['Close'].rolling(10).mean().bfill()

    last_row = data.iloc[-1]
    future_data = []
    prev_predicted_close = last_row['Close']
    last_date = last_row['Date']
    last_days = last_row['Days']
    last_rolling_close_5 = last_row['RollingClose5']
    last_rolling_close_10 = last_row['RollingClose10']

    for i in range(1, days + 1):
        date = last_date + timedelta(days=i)
        drift = 0.002 * i
        volume_drift = 0.001 * i
        dow = date.dayofweek

        row = {
            'Days': last_days + i,
            'Open': last_row['Open'] * (1 + drift),
            'High': last_row['High'] * (1 + drift),
            'Low': last_row['Low'] * (1 + drift),
            'Volume': last_row['Volume'] * (1 + volume_drift),
            'DayOfWeek': dow,
            'RollingClose5': (prev_predicted_close + last_rolling_close_5 * 5) / 6,
            'RollingClose10': (prev_predicted_close + last_rolling_close_10 * 10) / 11
        }

        pred = model.predict(pd.DataFrame([row]))[0]
        prev_predicted_close = pred
        last_rolling_close_5 = row['RollingClose5']
        last_rolling_close_10 = row['RollingClose10']

        future_data.append({
            'Date': date.strftime('%Y-%m-%d'),
            'PredictedClose': round(pred, 2)
        })

    return future_data

"""
