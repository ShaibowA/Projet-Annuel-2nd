# Projet Annuel - Conteneurisation Docker

## Présentation
Ce projet conteneurise l'application SilverHappy avec Docker.
L'application est composée de 3 services : un frontend Nginx, un backend Go et une base de données PostgreSQL.

## Prérequis
- Docker Desktop installé
- Docker Compose installé

## Lancer le projet en développement
docker-compose -f docker-compose.dev.yml up --build

## Lancer le projet en production
docker-compose -f docker-compose.prod.yml up

## Accès
- Frontend : http://localhost
- API Backend : http://localhost:8080

## Images Docker disponibles sur GitHub Container Registry
- ghcr.io/momogye11/sh_backend:latest
- ghcr.io/momogye11/sh_frontend:latest

## Structure du projet
- SH_Backend/ : API REST en Go
- SH_frontend/ : Interface web en HTML/CSS/JS
- docker-compose.dev.yml : Configuration développement
- docker-compose.prod.yml : Configuration production
- .env.example : Variables d'environnement à configurer
