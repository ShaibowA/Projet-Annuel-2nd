package config

import (
	"database/sql"
	"fmt"
	"log"

	_ "github.com/lib/pq"
)

var DB *sql.DB

func ConnectDatabase() {

	ConnStr := "host=51.255.192.224 port=5432 user=silverhappy password=aemprojetannuel2 dbname=silverhappy sslmode=disable"

	var err error
	DB, err = sql.Open("postgres", ConnStr)
	if err != nil {
		log.Fatal(err)
	}

	err = DB.Ping()
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println("Connexion à la base de données réussie ")
}
