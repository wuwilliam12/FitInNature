FROM public.ecr.aws/docker/library/python:3.11-slim

# Set working directory
WORKDIR /app

# Copy requirements first for better caching
COPY requirements.ci.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.ci.txt

# Copy the entire backend directory
COPY . .

# Expose port 8080 (matching the tutorial)
EXPOSE 8080

# Run with gunicorn for production
CMD ["gunicorn", "-w", "2", "-b", "0.0.0.0:8080", "app:create_app()"]