/**
 * GitLab MR Reviewer
 * 
 * This application reviews GitLab Merge Requests using the Google Gemini API.
 * 
 * ## Overview
 * The tool fetches the title, description, and code diffs of a specified GitLab Merge Request
 * and sends them to Gemini for a comprehensive review. It focuses on logic, bugs, and code quality.
 * 
 * ## Dependencies
 * - **Frontend**: React, Tailwind CSS, Lucide React, Motion, React Markdown.
 * - **Backend**: Express (Node.js), node-fetch.
 * - **AI**: @google/genai (Gemini API).
 * 
 * ## Configuration
 * The application uses environment variables for configuration:
 * - `GEMINI_API_KEY`: Your Google Gemini API key (injected by AI Studio).
 * - `GITLAB_TOKEN`: A Personal Access Token with API access to your GitLab instance.
 * - `GITLAB_BASE_URL`: The URL of your GitLab instance (defaults to https://gitlab.com).
 * 
 * ## Building and Running
 * 1. **Install Dependencies**:
 *    ```bash
 *    npm install
 *    ```
 * 2. **Set Environment Variables**:
 *    Ensure `GITLAB_TOKEN` and `GITLAB_BASE_URL` are set in your environment or `.env` file.
 * 3. **Run Development Server**:
 *    ```bash
 *    npm run dev
 *    ```
 *    The application will be available at http://localhost:3000.
 * 4. **Build for Production**:
 *    ```bash
 *    npm run build
 *    ```
 * 
 * ## Docker Deployment
 * You can also build and run the application using Docker:
 * 
 * 1. **Build the Docker Image**:
 *    ```bash
 *    docker build -t gitlab-mr-reviewer .
 *    ```
 * 2. **Run the Container**:
 *    ```bash
 *    docker run -p 3000:3000 \
 *      -e GEMINI_API_KEY="your_gemini_api_key" \
 *      -e GITLAB_TOKEN="your_gitlab_token" \
 *      -e GITLAB_BASE_URL="https://gitlab.com" \
 *      gitlab-mr-reviewer
 *    ```
 */
