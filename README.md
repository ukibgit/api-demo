A Postman collection named CI Demo containing all three endpoints from your Express application:
1. GET /health – checks whether the API is running.
2. POST /items – creates a new item.
3. GET /items – retrieves the list of items.
We'll configure the collection to use an environment variable for the base URL, so you can run it against port 10000 with Newman from another terminal.

1. Create the tests directory
From your project root, open another terminal and execute:
>>bash: mkdir -p tests

2. Create tests/postman_collection.json
cat > tests/postman_collection.json <<'EOF'
{
  "info": {
    "name": "CI Demo",
    "description": "Postman collection for testing the Express API endpoints.",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "1. Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/health",
          "host": ["{{baseUrl}}"],
          "path": ["health"]
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "type": "text/javascript",
            "exec": [
              "pm.test('Status code is 200', function () {",
              "    pm.response.to.have.status(200);",
              "});",
              "pm.test('API status is OK', function () {",
              "    pm.expect(pm.response.json().status).to.eql('OK');",
              "});"
            ]
          }
        }
      ]
    },
    {
      "name": "2. Create Item",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n    \"name\": \"CI Demo item\"\n}",
          "options": {
            "raw": {
              "language": "json"
            }
          }
        },
        "url": {
          "raw": "{{baseUrl}}/items",
          "host": ["{{baseUrl}}"],
          "path": ["items"]
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "type": "text/javascript",
            "exec": [
              "pm.test('Status code is 201', function () {",
              "    pm.response.to.have.status(201);",
              "});",
              "pm.test('Created item has an ID and name', function () {",
              "    const item = pm.response.json();",
              "    pm.expect(item).to.have.property('id');",
              "    pm.expect(item.name).to.eql('CI Demo item');",
              "    pm.environment.set('createdItemId', item.id);",
              "});"
            ]
          }
        }
      ]
    },
    {
      "name": "3. Get All Items",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/items",
          "host": ["{{baseUrl}}"],
          "path": ["items"]
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "type": "text/javascript",
            "exec": [
              "pm.test('Status code is 200', function () {",
              "    pm.response.to.have.status(200);",
              "});",
              "pm.test('Response is an array', function () {",
              "    pm.expect(pm.response.json()).to.be.an('array');",
              "});",
              "pm.test('Created item is present', function () {",
              "    const items = pm.response.json();",
              "    const createdId = Number(pm.environment.get('createdItemId'));",
              "    pm.expect(items.some(item => item.id === createdId)).to.eql(true);",
              "});"
            ]
          }
        }
      ]
    }
  ]
}
EOF

3. Create tests/postman_env.json
cat > tests/postman_env.json <<'EOF'
{
  "id": "ci-demo-local-environment",
  "name": "CI Demo Environment",
  "values": [
    {
      "key": "baseUrl",
      "value": "http://localhost:10000",
      "type": "default",
      "enabled": true
    },
    {
      "key": "createdItemId",
      "value": "",
      "type": "default",
      "enabled": true
    }
  ],
  "_postman_variable_scope": "environment",
  "_postman_exported_at": "2026-11-30T00:00:00.000Z",
  "_postman_exported_using": "Postman"
}
EOF

4. Verify the files
>>bash: ls -l tests/

Validate that both files contain valid JSON:

>>bash: python -m json.tool tests/postman_collection.json > /dev/null \
  && echo "Collection JSON: VALID"

>>bash: python -m json.tool tests/postman_env.json > /dev/null \
  && echo "Environment JSON: VALID"

5. Run Newman from another terminal
First, check whether Newman is installed:

>>bash: newman --version

If it is not installed and Node.js/npm are available:

>>bash: npm install -g newman

Now execute the collection:

>>bash: newman run tests/postman_collection.json \
  -e tests/postman_env.json \
  --reporters cli

For a more detailed execution:
>>bash: newman run tests/postman_collection.json \
  -e tests/postman_env.json \
  --reporters cli \
  --verbose

6. Expected execution
CI Demo
3 requests


GET /health
200 OK

Checks that the API returns status OK.

POST /items
201 Created

Creates an item and stores its ID in the environment.

GET /items
200 OK

Checks that the previously created item exists.

The expected final result is three successful requests and six passing assertions.

Important: Run Newman after the API is listening on port 10000. Also, execute the requests in their collection order because the final GET request checks the item created by the preceding POST request.

7. Check your project structure
You should now have:
your-project/
│
├── index.js
│
└── tests/
    ├── postman_collection.json
    └── postman_env.json


This gives you a reusable Postman collection that can later be integrated into your GitHub Actions CI/CD pipeline using Newman.
