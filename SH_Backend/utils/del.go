package utils

import (
	"example/SH_Backend/config"
)

func DeleteByID(table string, id string) error {
	query := "DELETE FROM " + table + " WHERE id = $1"
	_, err := config.DB.Exec(query, id)
	return err
}
