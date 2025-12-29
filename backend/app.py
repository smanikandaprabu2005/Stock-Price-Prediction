from flask import Flask, request, jsonify
from flask_cors import CORS
import yfinance as yf
from predict import predict_stock_price
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

@app.route('/stock-data', methods=['GET'])
def get_stock_data():
    ticker_symbol = request.args.get('ticker')
    if not ticker_symbol or ticker_symbol == '.NS':
        return jsonify({'status': 'error', 'message': 'Missing or invalid ticker symbol'}), 400
    period = request.args.get('period', '1mo')
    interval = request.args.get('interval', '1d')
    start = request.args.get('start')
    end = request.args.get('end')

    if not ticker_symbol:
        return jsonify({'status': 'error', 'message': 'Missing ticker symbol'}), 400

    try:
        ticker = yf.Ticker(ticker_symbol)
        if start and end:
            hist = ticker.history(start=start, end=end, interval=interval)
        else:
            hist = ticker.history(period=period, interval=interval)

        if hist.empty:
            return jsonify({'status': 'error', 'message': 'No data found'}), 404

        data = hist.reset_index()[['Date', 'Open', 'High', 'Low', 'Close', 'Volume']]
        data['Date'] = data['Date'].dt.strftime('%d-%m-%Y')
        return jsonify({'status': 'success', 'data': data.to_dict(orient='records')})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/predict', methods=['GET'])
def predict():
    ticker = request.args.get('ticker')
    days = int(request.args.get('days', 7))
    if not ticker:
        return jsonify({'status': 'error', 'message': 'Missing ticker symbol'}), 400
    try:
        prediction = predict_stock_price(ticker, days)
        if prediction:
            return jsonify({'status': 'success', 'predictions': prediction})
        else:
            return jsonify({'status': 'error', 'message': 'No data found'}), 404
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

# New optimized endpoint for large datasets
@app.route('/optimized-data', methods=['GET'])
def get_optimized_data():
    page = int(request.args.get('page', 1))
    page_size = int(request.args.get('page_size', 100))
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    ticker_filter = request.args.get('ticker')

    try:
        # Always use combined_file.csv
        file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'combined_file_preprocessed.csv')
        if not os.path.exists(file_path):
            return jsonify({'status': 'error', 'message': f'Dataset file not found at {file_path}.'}), 404

        df = pd.read_csv(file_path)

        # Rename any variant of 'symbol' column to 'Ticker' if necessary
        symbol_col = None
        for col in df.columns:
            if col.strip().lower() == 'symbol':
                symbol_col = col
                break
        if symbol_col and 'Ticker' not in df.columns:
            df.rename(columns={symbol_col: 'Ticker'}, inplace=True)

        # Check for Ticker column
        if ticker_filter and 'Ticker' not in df.columns:
            return jsonify({'status': 'error', 'message': "CSV file does not contain a 'Ticker' column."}), 500

        # Filter by ticker if provided
        if ticker_filter:
            df = df[df['Ticker'].astype(str).str.upper() == ticker_filter.upper()]

        # Filter by date if provided
        if start_date:
            df = df[df['Date'] >= start_date]
        if end_date:
            df = df[df['Date'] <= end_date]

        total_count = len(df)
        total_pages = (total_count + page_size - 1) // page_size if total_count > 0 else 1
        start_idx = (page - 1) * page_size
        end_idx = min(start_idx + page_size, total_count)
        paginated_data = df.iloc[start_idx:end_idx].to_dict('records')

        return jsonify({
            'status': 'success',
            'data': paginated_data,
            'pagination': {
                'page': page,
                'page_size': page_size,
                'total_count': total_count,
                'total_pages': total_pages
            }
        })
    except Exception as e:
        import traceback
        return jsonify({
            'status': 'error',
            'message': str(e),
            'traceback': traceback.format_exc()
        }), 500

@app.route('/tickers', methods=['GET'])
def get_tickers():
    try:
        # Always use combined_file.csv
        file_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'combined_file.csv')
        if not os.path.exists(file_path):
            return jsonify({'status': 'error', 'message': f'Dataset file not found at {file_path}.'}), 404

        df = pd.read_csv(file_path)

        # Find the ticker/symbol column (case-insensitive)
        ticker_col = None
        for col in df.columns:
            if col.strip().lower() in ['ticker', 'symbol']:
                ticker_col = col
                break
        
        if not ticker_col:
            return jsonify({'status': 'error', 'message': "CSV file does not contain a 'Ticker' or 'symbol' column."}), 500

        # Get unique tickers and sort them
        unique_tickers = sorted(df[ticker_col].astype(str).unique())

        return jsonify({'status': 'success', 'tickers': unique_tickers})
    except Exception as e:
        import traceback
        return jsonify({
            'status': 'error',
            'message': str(e),
            'traceback': traceback.format_exc()
        }), 500

if __name__ == '__main__':
    app.run(debug=True)

