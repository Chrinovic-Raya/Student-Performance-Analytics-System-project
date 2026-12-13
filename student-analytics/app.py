from flask import Flask, render_template, request, jsonify, send_file
from pathlib import Path
import pandas as pd
from analytics import clean, summarize
app = Flask(__name__, static_folder="public/static", static_url_path="/static")
app.config['MAX_CONTENT_LENGTH'] = 3 * 1024 * 1024
BASE = Path(__file__).resolve().parent
@app.get('/')
def index(): return render_template('index.html')
@app.get('/api/data')
def data():
    df, removed = clean(BASE / 'data' / 'sample.csv')
    return jsonify(**summarize(df), filename='Demo dataset', removed=removed)
@app.post('/api/upload')
def upload():
    f = request.files.get('file')
    if not f or not f.filename.lower().endswith('.csv'):
        return jsonify(error='Choose a CSV file.'), 400
    try:
        df, removed = clean(f.stream)
        if len(df) > 5000: raise ValueError('Maximum 5,000 valid student records.')
    except (ValueError, UnicodeError, pd.errors.ParserError) as e:
        return jsonify(error=str(e)), 400
    return jsonify(**summarize(df), filename=f.filename, removed=removed)
@app.post('/api/reset')
def reset(): return data()
@app.get('/download/sample')
def sample(): return send_file(BASE / 'data' / 'sample.csv', as_attachment=True)
@app.errorhandler(413)
def too_large(e): return jsonify(error='File exceeds 3 MB.'), 413
if __name__ == '__main__': app.run(debug=False)
