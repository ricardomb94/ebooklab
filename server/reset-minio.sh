#!/bin/bash

echo "🛑 Arrêt des services docker-compose..."
docker-compose down

echo "🧹 Suppression du conteneur ebook-minio (s'il existe)..."
docker rm -f ebook-minio 2>/dev/null || echo "Pas de conteneur ebook-minio à supprimer."

echo "🧹 Suppression de l'image minio/minio:latest (si présente)..."
docker rmi -f minio/minio:latest 2>/dev/null || echo "Pas d'image 'latest' à supprimer."

echo "🚀 Relance des services avec docker-compose..."
docker-compose up -d

echo "⏳ Attente de 10 secondes pour laisser MinIO démarrer..."
sleep 10

echo "📜 Affichage des 20 dernières lignes des logs de MinIO..."
docker logs ebook-minio --tail 20

echo "🔍 Vérification de l'accessibilité de l'interface WebUI..."
if curl -s --head http://localhost:9001 | grep "200 OK" > /dev/null; then
  echo "✅ MinIO WebUI est accessible sur http://localhost:9001"
else
  echo "❌ MinIO WebUI ne répond pas encore. Vérifie les logs avec 'docker logs ebook-minio'."
fi

echo "🔍 Vérification de l'accessibilité de l'API S3..."
if curl -s --head http://localhost:9000 | grep "200 OK" > /dev/null; then
  echo "✅ MinIO API S3 est accessible sur http://localhost:9000"
else
  echo "❌ MinIO API S3 ne répond pas encore. Vérifie les logs avec 'docker logs ebook-minio'."
fi
