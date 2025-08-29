from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

high_scores = []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/score', methods=['POST'])
def save_score():
    data = request.json
    score = data.get('score', 0)
    if isinstance(score, int):
        high_scores.append(score)
        high_scores.sort(reverse=True)  # urutkan
        high_scores[:] = high_scores[:5]  # simpan 5 besar
    return jsonify({'status': 'ok', 'high_scores': high_scores})

if __name__ == '__main__':
    app.run(debug=True)
