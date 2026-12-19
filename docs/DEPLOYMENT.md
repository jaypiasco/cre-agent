# Deployment Guide (AWS Lambda + Vercel + Langfuse)

This guide covers deploying **CRE-Agent** for production/portfolio use with zero idle backend cost:
- **Backend (`app/`):** Containerized FastAPI on **AWS Lambda** (Container Image + [AWS Lambda Web Adapter](https://github.com/awslabs/aws-lambda-web-adapter) + **Function URL**) via `Dockerfile` and `template.yaml`.
- **Frontend (`frontend/`):** Next.js App Router on **Vercel**.
- **Observability:** **Langfuse** (Cloud Hobby tier).

---

## 1. Prerequisites

- AWS account with [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) configured (`aws configure`)
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) (for Option A) or Docker (for Option B)
- Vercel account (connected to GitHub)
- Optional: Google AI Studio API key (`GEMINI_API_KEY`) or OpenAI / Anthropic key (not required when `LLM_PROVIDER=mock`)
- Optional: Langfuse Cloud project (`LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`)

---

## 2. Deploy FastAPI Backend to AWS Lambda

`Dockerfile` bundles the AWS Lambda Web Adapter extension (`/opt/extensions/lambda-adapter`) so the exact same Uvicorn container runs locally with Docker Compose and serverlessly on AWS Lambda behind an HTTPS Function URL.

### Option A: One-Command Deploy with AWS SAM (Recommended)

```bash
sam build
sam deploy --guided
```

When prompted by `sam deploy --guided`:
- **Stack Name:** `cre-agent-api`
- **AWS Region:** e.g. `us-east-1`
- **Parameter `LlmProvider`:** `mock` *(default for zero-cost live demos — pairs with the UI's floating **BYOK** switcher so reviewers can test the 4 built-in sample PDFs immediately or plug in their own key)*
- **Optional parameters:** `GeminiApiKey`, `LangfusePublicKey`, `LangfuseSecretKey`, `LangfuseHost`
- **Confirm changes / Allow SAM CLI IAM role creation:** `Y`
- **`CreAgentApiFunction` has no authentication:** `Y` *(public API consumed by the Vercel frontend)*

SAM prints `CreAgentApiUrl` in the stack outputs (e.g., `https://<id>.lambda-url.us-east-1.on.aws/`).

### Option B: Manual Docker + Amazon ECR + Lambda Console

1. **Create an ECR repository and authenticate Docker:**
   ```bash
   aws ecr create-repository --repository-name cre-agent-api --region us-east-1
   aws ecr get-login-password --region us-east-1 | \
     docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
   ```
2. **Build and push the image** (`--provenance=false` ensures a Lambda-compatible single-manifest image):
   ```bash
   docker build --platform linux/amd64 --provenance=false -t cre-agent-api .
   docker tag cre-agent-api:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/cre-agent-api:latest
   docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/cre-agent-api:latest
   ```
3. **Create the Lambda Function:**
   - In the **AWS Lambda Console** → **Create function** → **Container image**.
   - Select your `cre-agent-api:latest` image from ECR (`x86_64`).
   - Under **Configuration → General configuration**: set **Memory** to `1024 MB` and **Timeout** to `60 sec`.
   - Under **Configuration → Environment variables**: set `LLM_PROVIDER=mock` (and optionally `GEMINI_API_KEY`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST=https://cloud.langfuse.com`).
   - Under **Configuration → Function URL → Create function URL**:
     - **Auth type:** `NONE`
     - Leave Lambda's **Configure CORS** unchecked — FastAPI's `CORSMiddleware` already emits CORS headers, and enabling both causes duplicate header errors in browsers.
   - Copy your generated Function URL (e.g., `https://<id>.lambda-url.us-east-1.on.aws`).

> [!NOTE]
> Lambda Function URLs have a **6 MB** synchronous request/response payload limit (sufficient for standard CRE PDF invoices) and may incur a ~1–3s cold start on the first request after idle.

---

## 3. Deploy Next.js Frontend to Vercel

1. Import `jaypiasco/cre-agent` at [vercel.com/new](https://vercel.com/new).
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://<id>.lambda-url.us-east-1.on.aws` *(no trailing slash)*
4. Deploy! Vercel automatically builds with `npm run build` and serves the app globally.

---

## 4. Local Full-Stack Docker Run

Run both services locally with one command:

```bash
cp .env.example .env
# Set LLM_PROVIDER=mock (or gemini with your GEMINI_API_KEY)
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API & Swagger docs: `http://localhost:8000/docs`
