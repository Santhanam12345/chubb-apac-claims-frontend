# Chubb APAC Claims — Angular Frontend

Angular 19 standalone application for the claims assessment prototype.

## Requirements
- Node.js 20.11+ (or compatible Node 20 LTS)
- npm
- Spring Boot backend running at http://localhost:8080

## Run
```bash
npm install
npm start
```
Open http://localhost:4200

## Build
```bash
npm run build
```

## Screens
- Overview / manager dashboard
- Claims work queue
- Submit a claim
- Track a claim and provide additional information
- Claims officer assessment and workflow actions

## API integration
The API base URL is configured in `src/app/claim-api.service.ts` as `http://localhost:8080/api`.
The backend must allow CORS requests from `http://localhost:4200`. Add a Spring MVC CORS configuration for local development (see INTEGRATION_GUIDE.docx).

## Prototype limitations
The role selector is a UI demonstration only; it does not authenticate a user or enforce authorization. The backend demo currently accepts actor IDs in request bodies. Do not use this prototype with real personal or claims data.
