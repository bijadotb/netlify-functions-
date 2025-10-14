exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  // Handle CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: ''
    };
  }

  try {
    // Parse the request body
    const { image } = JSON.parse(event.body);
    
    if (!image) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: 'No image provided' })
      };
    }

    // Your Gemini API key
    const apiKey = 'AIzaSyDvTi6wV1q5opf2fOBxNOqMO0vQDiW43JA';
    
    // Call Gemini API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analyze this food image and provide ONLY a JSON response with the following exact format:
                {
                  "foodName": "name of the food in Arabic",
                  "calories": number,
                  "protein": number,
                  "carbs": number,
                  "fat": number,
                  "healthyFat": number
                }
                Provide nutritional information for the entire portion shown in the image.
                All numbers should be in grams except calories which is in kcal.
                Return ONLY the JSON, no other text.`
              },
              {
                inline_data: {
                  mime_type: "image/jpeg",
                  data: image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 500
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API Error:', response.status, errorData);
      return {
        statusCode: response.status,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          error: `API Error: ${response.status}`,
          details: errorData
        })
      };
    }

    const data = await response.json();
    
    // Parse Gemini response
    const candidates = data.candidates;
    if (!candidates || !candidates[0] || !candidates[0].content) {
      return {
        statusCode: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ error: 'Invalid response format from Gemini' })
      };
    }

    const content = candidates[0].content.parts[0].text;
    
    // Extract JSON from response
    const jsonString = content.trim()
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    
    const nutritionData = JSON.parse(jsonString);
    
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        success: true,
        data: nutritionData
      })
    };

  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        error: 'Internal server error',
        details: error.message
      })
    };
  }
};
```

## 📁 **Your GitHub Repository Structure:**

```
your-repo/
├── netlify/
│   └── functions/
│       └── fitness.js
└── README.md (optional)
