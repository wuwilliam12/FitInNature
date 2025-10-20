FROM public.ecr.aws/docker/library/python:3.12-slim

# Set working directory
WORKDIR /app

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the entire backend directory
COPY . .

# Expose port 8080 (matching the tutorial)
EXPOSE 8080

# Run with gunicorn for production
CMD ["gunicorn", "-w", "2", "-b", "0.0.0.0:8080", "endpoints:app"]