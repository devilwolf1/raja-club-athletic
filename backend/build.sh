#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt

python manage.py collectstatic --noinput
python manage.py migrate --noinput
python manage.py seed_raja
python manage.py seed_rbac_demo
python manage.py seed_transfer_targets
