.DEFAULT_GOAL := all

all:

start:
	make start-front & make start-back

start-front:
	cd fit-in-nature &&\
	npm install &&\
	npm start

start-back:
	cd fit-in-nature/backend &&\
	source venv/bin/activate &&\
	flask run --port=8080

# also clean build folder if ever need to build?
clean:
	@echo "Cleaning..."
	@if [ -d "fit-in-nature/node_modules" ]; then rm -rf fit-in-nature/node_modules; fi
	@echo "Clean complete."

config:
	git config -l

install-backend:
	python3 -m venv venv
	&& source venv/bin/activate
	&& pip install -r requirements.txt

init:
	git init
	git remote add origin git@gitlab.com:noga.rosenberg007/cs373-fall-2025-55085_05.git
	git push -u origin master

pull:
	@echo "Pulling"
	git pull
	git status

push:
	@echo "Auto push"
	git add .gitignore
	git add README.md
	git add fit-in-nature/IDB.ai.md
	git add fit-in-nature/public
	git add fit-in-nature/src
	git commit -m "auto commit"
	git push
	git status

# Auto pushes all tracked changes (BE CAREFUL)
# It also asks for commit message 
fancypush:
	@echo "Pushing all tracked changes"
	git add -A
	@read -p "Enter commit message: " msg; \
	git commit -m "$$msg" || echo "No changes to commit"
	git push
	git status

status:
	@echo "Status"
	git branch
	git remote -v
	git status

# Doesn't check full dependecies tree
versions:
	@echo "node version:"
	-@cd fit-in-nature && node -v
	@echo "npm version:"
	-@cd fit-in-nature && npm -v
	@echo "Dependecies:"
	-@cd fit-in-nature && npm list --depth=0
