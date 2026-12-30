// Catálogo de ejemplo para la demostración pública. Las portadas se sirven desde Open Library por ISBN.
// Es idempotente: un libro que ya existe (mismo ISBN) no se modifica.
const { sequelize, Sequelize } = require('../config/sequelize');
const { esperarBaseDatos } = require('./esperarBaseDatos');

// [isbn, título, autor, editorial, categoría, precio en quetzales, reseña]
const LIBROS = [
  ["9780307474728", "Cien años de soledad", "Gabriel García Márquez", "Vintage Español", "Literatura", 125, "La saga de los Buendía en Macondo, a lo largo de siete generaciones."],
  ["9780307387141", "El amor en los tiempos del cólera", "Gabriel García Márquez", "Vintage Español", "Literatura", 120, "Un amor que espera más de medio siglo para cumplirse."],
  ["9788408163381", "La sombra del viento", "Carlos Ruiz Zafón", "Planeta", "Ficción y Novela", 140, "Un libro olvidado arrastra a un joven a un misterio en la Barcelona de posguerra."],
  ["9780307475466", "Rayuela", "Julio Cortázar", "Vintage Español", "Ficción y Novela", 130, "Una novela que puede leerse en más de un orden, entre París y Buenos Aires."],
  ["9788478884452", "Harry Potter y la piedra filosofal", "J. K. Rowling", "Salamandra", "Infantil y Juvenil", 160, "El primer año de Harry en el colegio Hogwarts de magia y hechicería."],
  ["9788498381498", "El principito", "Antoine de Saint-Exupéry", "Salamandra", "Infantil y Juvenil", 95, "Un piloto perdido en el desierto conoce a un niño llegado de otro planeta."],
  ["9788497592208", "El Alquimista", "Paulo Coelho", "Planeta", "Autoayuda y Desarrollo Personal", 110, "El viaje de un pastor en busca de su leyenda personal."],
  ["9788420674209", "El túnel", "Ernesto Sabato", "Seix Barral", "Literatura", 85, "La confesión de un pintor obsesionado y del crimen que cometió."],
  ["9780132350884", "Clean Code", "Robert C. Martin", "Prentice Hall", "Ciencia y Tecnología", 395, "Principios para escribir código legible y mantenible."],
  ["9780201633610", "Design Patterns", "Erich Gamma", "Addison-Wesley", "Ciencia y Tecnología", 450, "El catálogo clásico de patrones de diseño orientados a objetos."],
  ["9780262033848", "Introduction to Algorithms", "Thomas H. Cormen", "MIT Press", "Ciencia y Tecnología", 625, "Referencia completa sobre algoritmos y estructuras de datos."],
  ["9780062316097", "Sapiens", "Yuval Noah Harari", "Harper", "Historia", 190, "Un recorrido por la historia de la humanidad."],
  ["9780141439518", "Pride and Prejudice", "Jane Austen", "Penguin", "Literatura", 90, "Orgullo, prejuicio y matrimonio en la Inglaterra de la Regencia."],
  ["9780061120084", "To Kill a Mockingbird", "Harper Lee", "Harper Perennial", "Literatura", 115, "La infancia y la injusticia racial en un pueblo del sur de Estados Unidos."],
  ["9788499890944", "1984", "George Orwell", "Debolsillo", "Ficción y Novela", 105, "La distopía de la vigilancia total y el Gran Hermano."],
  ["9788499088075", "La casa de los espíritus", "Isabel Allende", "Debolsillo", "Ficción y Novela", 135, "La historia de la familia Trueba a través de varias generaciones."],
  ["9788433920423", "La conjura de los necios", "John Kennedy Toole", "Anagrama", "Ficción y Novela", 150, "Las desventuras de Ignatius J. Reilly en Nueva Orleans."],
];

async function seedDemo() {
  await sequelize.transaction(async (transaction) => {
    const correr = (sql, bind) => sequelize.query(sql, { bind, transaction, type: Sequelize.QueryTypes.SELECT });
    const idPorNombre = async (tabla, nombre) => {
      await correr(`INSERT INTO ${tabla} (nombre) VALUES ($1) ON CONFLICT (nombre) DO NOTHING;`, [nombre]);
      const [fila] = await correr(`SELECT id FROM ${tabla} WHERE nombre = $1;`, [nombre]);
      return fila.id;
    };
    // El catálogo no depende de que ya exista el Administrador: aquí se aseguran la sucursal y la bodega.
    let [bodega] = await correr("SELECT id FROM bodegas WHERE nombre = 'Bodega Principal' LIMIT 1;");
    if (!bodega) {
      let [sucursal] = await correr("SELECT id FROM sucursales WHERE nombre = 'Sucursal Central' LIMIT 1;");
      if (!sucursal) {
        [sucursal] = await correr(
          'INSERT INTO sucursales (nombre, direccion, telefono) VALUES ($1, $2, $3) RETURNING id;',
          ['Sucursal Central', 'Centro Comercial Paulinos Local L6, Quetzaltenango', '+502 5614 7611'],
        );
      }
      [bodega] = await correr(
        'INSERT INTO bodegas (sucursal_id, nombre, descripcion) VALUES ($1, $2, $3) RETURNING id;',
        [sucursal.id, 'Bodega Principal', 'Bodega central de almacenamiento y recepción'],
      );
    }

    for (const [posicion, [isbn, titulo, autor, editorial, categoria, precio, resena]] of LIBROS.entries()) {
      const [existente] = await correr('SELECT id FROM libros WHERE isbn = $1;', [isbn]);
      if (existente) continue;
      const [libro] = await correr(
        `INSERT INTO libros (autor_id, editorial_id, categoria_id, titulo, isbn, resena, imagen_url, precio)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id;`,
        [
          await idPorNombre('autores', autor),
          await idPorNombre('editoriales', editorial),
          await idPorNombre('categorias', categoria),
          titulo, isbn, resena, `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`, precio,
        ],
      );
      // Unos pocos quedan por debajo del mínimo para que los reportes de reposición tengan datos.
      const existencias = posicion % 6 === 5 ? 2 : 6 + (posicion % 5) * 3;
      await correr('INSERT INTO inventarios (libro_id, bodega_id, stock_actual) VALUES ($1, $2, $3);', [libro.id, bodega.id, existencias]);
    }
  });
  console.log('[SEED DEMO] Catálogo de ejemplo listo.');
}

esperarBaseDatos()
  .then(seedDemo)
  .then(() => sequelize.close())
  .catch((error) => {
    console.error(`[SEED DEMO] Error: ${error.message}`);
    process.exit(1);
  });
