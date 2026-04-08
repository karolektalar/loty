# Loty — wyszukiwarka tanich lotów

Porównuje ceny lotów z wielu źródeł jednocześnie. Scrapuje Google Flights przez Playwright, opcjonalnie szuka hoteli na Booking.com.

## Wymagania

- [Docker](https://docs.docker.com/get-docker/) z Docker Compose

## Uruchomienie

```bash
git clone https://github.com/karolektalar/loty.git
cd loty
docker-compose up -d
```

Pierwsze uruchomienie może potrwać kilka minut (budowanie obrazu, instalacja Chromium).

Aplikacja będzie dostępna pod **http://localhost:3111**.

## Zatrzymanie

```bash
docker-compose down
```

Dane w bazie PostgreSQL są zachowywane między restartami (Docker volume `pgdata`).

Żeby usunąć też dane:

```bash
docker-compose down -v
```
