import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import fetch from "node-fetch";

async function importTasks() {
  const csvFilePath = path.resolve("./tasks.csv");

  console.log("⚽ Preparando para colocar os jogadores em campo...");

  // Lê o arquivo CSV
  const fileContent = fs.readFileSync(csvFilePath, "utf-8");

  // Parseia o CSV
  const records = [];
  const parser = parse(fileContent, {
    columns: true, // usa a primeira linha como nomes de propriedades
    skip_empty_lines: true,
    trim: true,
  });

  for await (const record of parser) {
    records.push(record);
  }

  console.log(`🏟️ Encontradas ${records.length} tasks no CSV.`);

  // Importa cada task
  let count = 0;
  for (const task of records) {
    try {
      const response = await fetch("http://localhost:3370/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
        }),
      });

      if (!response.ok) {
        console.error(`❌ Erro ao colocar ${task.title} em campo.`);
        continue;
      }

      const createdTask = await response.json();
      count++;
      console.log(
        `⚡ Jogador "${createdTask.title}" entrou no time! (ID: ${createdTask.id})`
      );
    } catch (error) {
      console.error(`❌ Falha ao enviar a task "${task.title}"`, error);
    }
  }

  console.log(
    `✅ Importação concluída! ${count} jogador(es) agora estão no time.`
  );
}

// Executa a função
importTasks();
