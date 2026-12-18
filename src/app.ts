// Importa a biblioteca Express e também o tipo Express
// O Express será utilizado para criar o servidor web
import express from "express";
import type { Express, Request, Response } from "express";
// Importa o módulo fs para manipulação de arquivos
import fs from "fs";
// importar a classe Player do arquivo Player.ts
/* Por que Player.ts deve ser importado com a extensão .js?
Acesse: https://notpad.org/aula1609
*/
import { Player } from "./models/Player.js"; 

// Cria uma aplicação Express
// A função express() devolve um objeto que representa o servidor da aplicação
const app: Express = express();

/* Middleware para permitir que o servidor aceite 
requisições com corpo em formato JSON */
app.use(express.json());

// Define a porta onde o servidor ficará disponível
// Neste caso, o servidor poderá ser acessado pela porta 8081
const PORT: number = 8081;

// Define o nome do diretorio onde os arquivos serão armazenados
const DATA_FILE = "./data/players.json";

/*
Função para garantir que o diretório de dados exista antes de salvar os arquivos.
Se o diretório não existir, ele será criado.
*/
function ensureDataFolderExists() {
  const dataFolder = "./data";
  if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
  }
}

// Chamar a função para garantir que o diretório de dados exista
// antes de qualquer operação de leitura ou escrita de arquivos
ensureDataFolderExists();

// Função para salvar os dados do player em um arquivo JSON
function savePlayerState(player: Player) {
  // Converte o objeto player em uma string JSON
  const data = JSON.stringify(player, null, 2);
  // Salva a string JSON no arquivo definido em DATA_FILE
  fs.writeFileSync(DATA_FILE, data, "utf-8");
}

// Função para carregar os dados do player de um arquivo JSON
function loadPlayerState(): Player {
  // Verifica se o arquivo de dados existe
  if (fs.existsSync(DATA_FILE)) {
    // Lê o conteúdo do arquivo e converte de volta para um objeto Player
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    const playerData = JSON.parse(data);

    /* ATENÇÃO:  JSON.parse() retorna um objeto "puro" 
    (sem os metodos da classe Player).
    Para que o objeto tenha os métodos da classe Player, precisamos criar 
    uma nova instância da classe Player e passar os dados carregados 
    para o construtor.
    */
    return new Player(playerData.name, playerData.health, playerData.level);
  }
  // Cria um novo player se não existir com nome "Jogador1", 100 de vida e nível 1
  const newPlayer = new Player("Jeffinho", 100, 1);
  savePlayerState(newPlayer);
  return newPlayer;
}

// Inicializa o player carregando seu estado do arquivo JSON
let player: Player = loadPlayerState();

// Rota GET para obter informações sobre um player
/* Quando um usuario acessar a rota "/player" via GET, o servidor
 irá retornar suas informações em formato JSON. */
app.get("/player", (req: Request, res: Response) => {
  res.json({
    message: "Informações do player",
    player: player,
  });
});

// Rota POST para atacar o player
/* Quando um usuario acessar a rota "/player/attack" via POST, o servidor
 irá chamar o método attack() do player e retornar a mensagem resultante. */
app.post("/player/attack", (req: Request, res: Response) => {
  // Chamar o método attack() do player e armazenar a mensagem retornada
  const attackMessage = player.attack();
  res.json({ 
    message: attackMessage,
  });
});

// Rota POST para causar dano ao player
/* Quando um usuario acessar a rota "/player/damage" via POST, o servidor
 irá chamar o método takeDamage() do player e retornar a mensagem resultante. */
app.post("/player/damage", (req: Request, res: Response) => {
  // Extrair o valor de dano do corpo da requisição
  const { damage } = req.body;
  // Chamar o método takeDamage() do player e armazenar a mensagem retornada
  const damageMessage = player.takeDamage(damage);
  // Salvar o estado atual do player no arquivo JSON
  savePlayerState(player);
  res.json({ 
    // Retornar a mensagem de dano, a vida atual e o nível atual do player
    action: damageMessage,
    // Retornar a vida atual e o nível atual do player
    currentHealth: player.health,
    // Retornar o nível atual do player
    currentLevel: player.level
  });
});

// Inicializa o servidor utilizando a porta definida
// O método listen() faz o servidor começar a "escutar" requisições HTTP
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log("Rotas Disponiveis:");
  console.log(`GET http://localhost:${PORT}/player - Obter informações do player`);
  console.log(`POST http://localhost:${PORT}/player/attack - Atacar o player`);
  console.log(`POST http://localhost:${PORT}/player/damage - Causar dano ao player`);

});