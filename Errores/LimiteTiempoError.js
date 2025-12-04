

class TiempoEsperaError extends Error {

  constructor() {
    super();
    this.name = "TiempoEsperaError";
    this.message = "Se acabó el tiempo límite de espera";
  }
}

export { TiempoEsperaError };

































































// --- ARCHIVO: api.js ---

import { TiempoEsperaError } from "./TiempoEsperaError.js";

// Función: fetchData - Realiza peticiones HTTP con timeout
// const fetchData = async (url) => {

  const TiempoLimite = new Promise((resolve, reject) => {

    setTimeout(() => {
      reject(new TiempoEsperaError)
    }, 5000);
  })

  const peticion = fetch(url)

  try {

    const res = await Promise.race([peticion, TiempoLimite]);

    if (res.ok) {
      const data = await res.json();
      return data;
    } else {
      throw new Error("Algo salió mal: " + res.status);
    }


  } catch (error) {
    console.log("ocurrió un error: " + error.message);
    return [];
  }

// }

export { fetchData }


// --- ARCHIVO: User.js ---

import { fetchData } from "../api.js";

// Clase: User - Constructor
class User {

  constructor() {
    this.users = [];
  }

  // Clase: User - Método: loadUsers - Carga usuarios desde API
  loadUsers = async () => {
    const data = await fetchData("https://jsonplaceholder.typicode.com/users");
    this.users = data.filter(us => us.id && us.username && us.email && us.address && us.address.city && us.phone && us.company && us.company.name);
  }

  // Clase: User - Método: getUserById - Busca usuario por ID
  getUserById = (id) => {

    const us = this.users.filter(usi => usi.id === id);
    return us;
  }

  // Clase: User - Método: getUserByEmail - Busca usuario por email
  getUserByEmail = (email) => {

    const us = this.users.filter(usi => usi.email === email);
    return us;
  }

  // Clase: User - Método: getUserByCity - Busca usuarios por ciudad
  getUserByCity = (city) => {

    const us = this.users.filter(usi => usi.address.city === city);
    return us;
  }

  // Clase: User - Método: getDuplicados - Detecta usuarios duplicados por propiedad
  getDuplicados = (prop) => {
    let dupli = new Set()
    for (const us of this.users) {
      if (dupli.has(us[prop])) {
        return true;
      } else {
        dupli.add(us[prop]);
      }
    }
    return false;

  }

  // Clase: User - Método: getMostPopularCity - Obtiene la ciudad con más usuarios
  getMostPopularCity = () => {

    let ciudadPopular = {}
    for (const us of this.users) {
      if (!ciudadPopular[us.address.city]) {
        ciudadPopular[us.address.city] = { city: us.address.city, cantidad: 1 }
      } else {
        ciudadPopular[us.address.city].cantidad++;
      }
    }
    const ranking = Object.entries(ciudadPopular).sort((a, b) => b[1].cantidad - a[1].cantidad);
    return ranking[0][0];
  }

}

export { User }


// --- ARCHIVO: Post.js ---

import { fetchData } from "../api.js";

// Clase: Post - Constructor
class Post {

  constructor() {
    this.posts = [];
  }

  // Clase: Post - Método: loadPosts - Carga posts desde API
  loadPosts = async () => {
    this.posts = await fetchData("https://jsonplaceholder.typicode.com/posts");
  }

  // Clase: Post - Método: getPostByUser - Obtiene posts de un usuario específico
  getPostByUser = (userId) => {
    const postUser = this.posts.filter(po => po.userId === userId);
    return postUser;
  }

  // Clase: Post - Método: getTopUserPosters - Obtiene ranking de top 5 usuarios con más posts
  getTopUserPosters = () => {

    let topUsers = {};

    for (const po of this.posts) {

      if (!topUsers[po.userId]) {
        topUsers[po.userId] = {
          userId: po.userId, cantidad: 1
        }

      } else {
        topUsers[po.userId].cantidad++;

      }
    }

    const ranking = Object.entries(topUsers);
    const rankingOrder = ranking.sort((a, b) => b[1].cantidad - a[1].cantidad);
    return rankingOrder.slice(0, 5);
  }

  // Clase: Post - Método: getPostByKey - Busca posts por palabra clave en título o contenido
  getPostByKey = (keyword) => {

    const filtrado = this.posts.filter(po => po.title.includes(keyword) || po.body.includes(keyword));
    return filtrado;

  }

}

const po = new Post();
await po.loadPosts();
console.log(po.getPostByKey("facere"));

export { Post };


// --- ARCHIVO: main.js ---

import { User } from "./User.js";
import { Post } from "./Post.js";

// Función: Main - Función principal de la aplicación
const Main = async () => {

  const user = new User();
  const post = new Post();
  const cargaU = await user.loadUsers();
  const cargaP = await post.loadPosts();

  // Main - Función: userSinPost - Obtiene usuarios sin publicaciones
  const userSinPost = () => {

    let sinPost = {};

    for (const us of user.users) {
      let aux = true;
      for (const po of post.posts) {

        if (us.id === po.userId) {
          aux = false;
          break;
        }
      }
      if (aux) {
        sinPost[us.id] = us;
      }
    }
    return sinPost;
  }

  // Main - Función: userPercent - Calcula porcentaje de publicaciones por usuario
  const userPercent = () => {

    const totalPost = post.posts.length;
    let totalPorcentaje = {}

    for (const po of post.posts) {


      if (!totalPorcentaje[po.userId]) {
        totalPorcentaje[po.userId] = { "userId": po.userId, "cantidad": 1, "porcentaje": (100 / totalPost) * 1 };
      } else {
        totalPorcentaje[po.userId].cantidad++;
        totalPorcentaje[po.userId].porcentaje = (100 / totalPost) * (totalPorcentaje[po.userId].cantidad);
      };
    }

    console.log("Porcentaje de publicaciones por User")
    console.log("---------------")
    const totalArray = Object.entries(totalPorcentaje).sort((a, b) => b[1].porcentaje - a[1].porcentaje);
    for (const to of totalArray) {
      console.log(to[0] + ": " + to[1].porcentaje + "%");
    }
  }

  // Main - Función: mostPopularCity - Obtiene estadísticas de ciudad más popular
  const mostPopularCity = () => {

    const cityStats = {};

    for (const us of user.users) {
      let id = us.id;
      let ciu = us.address.city;
      let posteos = post.getPostByUser(id).length;

      if (!cityStats[ciu]) {
        cityStats[ciu] = { users: 1, post: posteos };
      } else {
        cityStats[ciu].post += posteos;
        cityStats[ciu].users++;

      }
    }

  }

}

Main();
