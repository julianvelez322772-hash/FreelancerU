// ══════════════════════════════════════════════════════
// Patrón Factory Method — Creación de usuarios por rol
// HU-01: Registro de usuario | RN-01: correo .edu.co
// ══════════════════════════════════════════════════════

const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");

// Clase abstracta (simulada en JS)
class UsuarioFactory {
  async crearUsuario(datos) {
    throw new Error("crearUsuario() debe ser implementado por subclases");
  }

  async _hashPassword(password) {
    return bcrypt.hash(password, 10); // RNF-02: bcrypt
  }

  _validarCorreoInstitucional(correo) {
    // RN-01: Solo correos .edu.co
    return correo.endsWith(".edu.co");
  }
}

// Factory concreta: Freelancer
class FreelancerFactory extends UsuarioFactory {
  async crearUsuario(datos) {
    if (!this._validarCorreoInstitucional(datos.correo)) {
      throw new Error("Solo se admiten correos institucionales (.edu.co)");
    }
    const passwordHash = await this._hashPassword(datos.password);
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    return {
      id: uuidv4(),
      nombre: datos.nombre,
      correo: datos.correo,
      password_hash: passwordHash,
      rol: "freelancer",
      universidad: datos.universidad,
      carrera: datos.carrera,
      habilidades: JSON.stringify(datos.habilidades || []),
      descripcion: "",
      calificacion_promedio: 0,
      saldo: 0,
      estado: "pendiente",
      codigo_verificacion: codigo,
    };
  }
}

// Factory concreta: Cliente
class ClienteFactory extends UsuarioFactory {
  async crearUsuario(datos) {
    if (!this._validarCorreoInstitucional(datos.correo)) {
      throw new Error("Solo se admiten correos institucionales (.edu.co)");
    }
    const passwordHash = await this._hashPassword(datos.password);
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    return {
      id: uuidv4(),
      nombre: datos.nombre,
      correo: datos.correo,
      password_hash: passwordHash,
      rol: "cliente",
      universidad: datos.universidad,
      carrera: datos.carrera,
      habilidades: "[]",
      descripcion: "",
      calificacion_promedio: 0,
      saldo: 0,
      estado: "pendiente",
      codigo_verificacion: codigo,
    };
  }
}

// Selector de factory según rol
function getFactory(rol) {
  switch (rol) {
    case "freelancer":
      return new FreelancerFactory();
    case "cliente":
      return new ClienteFactory();
    default:
      throw new Error(`Rol no válido: ${rol}`);
  }
}

module.exports = { UsuarioFactory, FreelancerFactory, ClienteFactory, getFactory };
