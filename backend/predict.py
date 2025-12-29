import yfinance as yf
import pandas as pd
from sklearn.linear_model import LinearRegression
from datetime import timedelta
from lightgbm import LGBMRegressor

def create_features(df):
    df['Date'] = pd.to_datetime(df['Date'])
    df['Days'] = df['Date'].map(pd.Timestamp.toordinal)
    df['DayOfWeek'] = df['Date'].dt.dayofweek
    df['RollingClose5'] = df['Close'].rolling(window=5).mean().fillna(method='bfill')
    df['RollingClose10'] = df['Close'].rolling(window=10).mean().fillna(method='bfill')
    return df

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

        targets = {
            'Close': df['Close'],
            'Open': df['Open'],
            'High': df['High'],
            'Low': df['Low']
        }

        models = {}
        for label in targets:
            X = df[features]
            y = targets[label]
            # Split into train and test sets
            from sklearn.model_selection import train_test_split
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
            model = LGBMRegressor(
                n_estimators=500,
                learning_rate=0.01,
                max_depth=10,
                subsample=0.8,
                colsample_bytree=0.8,
                lambda_l1=0.1,
                lambda_l2=0.1
            )
            model.fit(X_train, y_train)
            # Optionally, evaluate model here
            # y_pred = model.predict(X_test)
            # print(f"{label} Test RMSE:", np.sqrt(np.mean((y_test - y_pred) ** 2)))
            # Retrain on full data for future prediction
            model.fit(X, y)
            models[label] = model

        last_row = df.iloc[-1]
        return generate_future_data(last_row, models, days)

    except Exception as e:
        print(f"Prediction error: {e}")
        return []


def generate_future_data(last_row, models, days):
    future_data = []
    prev_predicted = {
        'Close': last_row['Close'],
        'Open': last_row['Open'],
        'High': last_row['High'],
        'Low': last_row['Low']
    }
    last_rolling_close_5 = last_row['RollingClose5']
    last_rolling_close_10 = last_row['RollingClose10']
    last_volume = last_row['Volume']
    last_days = last_row['Days']
    last_date = last_row['Date']

    for i in range(1, days + 1):
        date = last_date + timedelta(days=i)
        # No drift applied
        open_val = prev_predicted['Open']
        high_val = prev_predicted['High']
        low_val = prev_predicted['Low']
        volume_val = last_volume  # No drift on volume
        dow = date.dayofweek

        # Update rolling averages using previous predicted close
        rolling_close_5 = (prev_predicted['Close'] + last_rolling_close_5 * 5) / 6
        rolling_close_10 = (prev_predicted['Close'] + last_rolling_close_10 * 10) / 11

        features = {
            'Days': last_days + i,
            'Open': open_val,
            'High': high_val,
            'Low': low_val,
            'Volume': volume_val,
            'DayOfWeek': dow,
            'RollingClose5': rolling_close_5,
            'RollingClose10': rolling_close_10,
        }

        # Predict each attribute
        pred_close = models['Close'].predict(pd.DataFrame([features]))[0]
        pred_open = models['Open'].predict(pd.DataFrame([features]))[0]
        pred_high = models['High'].predict(pd.DataFrame([features]))[0]
        pred_low = models['Low'].predict(pd.DataFrame([features]))[0]

        prev_predicted = {
            'Close': pred_close,
            'Open': pred_open,
            'High': pred_high,
            'Low': pred_low
        }
        last_rolling_close_5 = rolling_close_5
        last_rolling_close_10 = rolling_close_10

        future_data.append({
            "Date": date.strftime('%Y-%m-%d'),
            "Close": round(pred_close, 2),
            "Open": round(pred_open, 2),
            "High": round(pred_high, 2),
            "Low": round(pred_low, 2)
        })

    return future_data





















    
