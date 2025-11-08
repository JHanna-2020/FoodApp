from flask import Flask, render_template, request, jsonify
import requests
import os
from dotenv import load_dotenv
load_dotenv()
app = Flask(__name__)
API_KEY = os.environ.get('SPOONACULAR_API_KEY')
@app.route('/')
def receipes():
    return render_template('index.html')





@app.route('/api/find-recipes')
def api_find_receipes():
    ingredients = request.args.get('ingredients')
    if not API_KEY:
        return jsonify({'error': 'API key not configured on server. You need to create ".env" '}), 500
    if not ingredients:
        return jsonify({'error': 'No ingredients provided'})
    api_url = f"https://api.spoonacular.com/recipes/findByIngredients?ingredients={ingredients}&number=5&apiKey={API_KEY}"
    try:
        response = requests.get(api_url)
        response.raise_for_status()
        receipes = response.json()
        return jsonify(receipes)
    except requests.exceptions.HTTPError as err:
        if err.response.status_code == 401:
            return jsonify({'error': 'Invalid API key. Check .env file.'}), 401
        return jsonify({'error': str(err)}), 500
    except Exception as e:
        # Handle any other errors (e.g., network issues)
        return jsonify({'error': str(e)}), 500

@app.route('/api/get-url')
def api_get_url():
    # Get the recipe ID from the JS fetch request
    # (e.g., /api/get-url?id=12345)
    recipe_id = request.args.get('id')

    if not API_KEY:
        return jsonify({'error': 'API key not configured on server.'}), 500

    if not recipe_id:
        return jsonify({'error': 'No recipe ID provided.'}), 400

    # This is the *second* Spoonacular URL, also using the secret key
    api_url = f"https://api.spoonacular.com/recipes/{recipe_id}/information?apiKey={API_KEY}"

    try:
        # Make the request
        response = requests.get(api_url)
        response.raise_for_status()
        recipe_info = response.json()

        # Find the URL in the response and send *only* that back to the JS
        url_to_send = recipe_info.get('spoonacularSourceUrl')
        return jsonify({'url': url_to_send})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
if __name__ == '__main__':
    app.run(debug=True)
