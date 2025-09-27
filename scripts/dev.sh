#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        echo -e "${RED}Error: Docker is not running.${NC}"
        exit 1
    fi
}

case "$1" in
    "up")
        check_docker
        echo -e "${GREEN}Starting development environment...${NC}"
        docker-compose up -d
        echo -e "${GREEN}Running database migrations...${NC}"
        docker-compose exec app npm run typeorm migration:run
        ;;
    "down")
        check_docker
        echo -e "${GREEN}Stopping development environment...${NC}"
        docker-compose down
        ;;
    "logs")
        check_docker
        docker-compose logs -f
        ;;
    "bash")
        check_docker
        docker-compose exec app bash
        ;;
    "psql")
        check_docker
        docker-compose exec postgres psql -U postgres -d freight_matcher
        ;;
    "test")
        check_docker
        docker-compose exec app npm run test
        ;;
    *)
        echo "Usage: $0 {up|down|logs|bash|psql|test}"
        exit 1
        ;;
esac