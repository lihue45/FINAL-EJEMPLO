// ---------- Cuenta regresiva del cumpleaños ----------
const cuentaCumple = document.getElementById("cuenta-regresiva");

if (cuentaCumple) {
  const fechaCumple = new Date("2027-04-01T23:59:59-03:00").getTime();

  function actualizarCuentaCumple() {
    const restante = Math.max(0, fechaCumple - Date.now());
    const dias = Math.floor(restante / 86400000);
    const horas = Math.floor(restante / 3600000) % 24;
    const minutos = Math.floor(restante / 60000) % 60;
    const segundos = Math.floor(restante / 1000) % 60;
    cuentaCumple.textContent = restante ?
      dias + " días · " + horas + " h · " + minutos + " min · " + segundos + " s" :
      "¡Llegó el cumpleaños!";
  }

  actualizarCuentaCumple();
  setInterval(actualizarCuentaCumple, 1000);
}

// ---------- reproductor de Spotify (todas las páginas) ----------
const btnMusica = document.getElementById("boton-musica");
const panelSpotify = document.getElementById("panel-spotify");

if (btnMusica && panelSpotify) {
  btnMusica.addEventListener("click", function () {
    const abierto = !panelSpotify.hidden;
    panelSpotify.hidden = abierto;
    btnMusica.setAttribute("aria-expanded", String(!abierto));
  });
}

// ---------- Flecha para volver arriba ----------
const botonSubir = document.getElementById("boton-subir");

if (botonSubir) {
  function revisarFinalDePagina() {
    const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10;
    botonSubir.hidden = !alFinal;
  }

  window.addEventListener("scroll", revisarFinalDePagina);
  window.addEventListener("resize", revisarFinalDePagina);

  botonSubir.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const contenidoSubasta = document.getElementById("contenido-subasta");

if (contenidoSubasta) {
  const fechaCierre = new Date("2027-04-01T23:59:59-03:00").getTime();
  const claveSubasta = "cumple-subasta-v2";
  const tarjetas = Array.from(document.querySelectorAll("[data-tarjeta]"));
  const detalles = document.querySelectorAll("[data-detalle]");
  const listasPostores = document.querySelectorAll("[data-postores]");
  const vistaCatalogo = document.getElementById("vista-catalogo");
  const vistaProducto = document.getElementById("vista-producto");
  const mensajeSubasta = document.getElementById("mensaje-subasta");
  const formularioImporte = document.getElementById("formulario-importe");
  const formularioDatos = document.getElementById("formulario-datos");
  const datosOferta = document.getElementById("datos-oferta");
  const resumenOferta = document.getElementById("resumen-oferta");
  const botonOfertar = document.getElementById("boton-ofertar");
  const modalOferta = document.getElementById("modal-oferta");
  const modalDatos = document.getElementById("modal-datos");
  const monedaSubasta = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  });

  let registros = {};
  let productoActual = null;
  let vistaActual = "catalogo";
  let pendiente = null;
  let campoPorCorregir = null;

  // Recupero las ofertas guardadas en este navegador.
  try {
    const guardados = JSON.parse(localStorage.getItem(claveSubasta));
    if (guardados && typeof guardados === "object" && !Array.isArray(guardados)) {
      registros = guardados;
    }
  } catch {
    registros = {};
  }

  // Las ofertas iniciales están escritas en el HTML de cada producto.
  listasPostores.forEach(function (lista) {
    const numero = lista.dataset.postores;
    if (!Array.isArray(registros[numero]) || !registros[numero].length) {
      registros[numero] = Array.from(lista.querySelectorAll("li")).map(function (fila) {
        return {
          nombre: fila.querySelector("span").textContent,
          monto: Number(fila.dataset.monto)
        };
      });
    }
  });

  function guardarSubasta() {
    try {
      localStorage.setItem(claveSubasta, JSON.stringify(registros));
    } catch {
      mensajeSubasta.textContent = "Tu navegador no pudo guardar el progreso. Mantené esta página abierta para conservar tu oferta.";
    }
  }

  function terminoSubasta() {
    return Date.now() >= fechaCierre;
  }

  function estadoProducto(numero) {
    const primera = registros[numero][0];
    if (terminoSubasta()) {
      return primera.propia ? "Ganaste la subasta" : "Subasta finalizada";
    }
    return primera.propia ? "Vas ganando" : "Subasta abierta";
  }

  function ocultarDatos() {
    pendiente = null;
    datosOferta.hidden = true;
    resumenOferta.hidden = true;
    formularioDatos.hidden = false;
    formularioDatos.reset();
    formularioDatos.elements.tarjeta.setCustomValidity("");
    botonOfertar.setAttribute("aria-expanded", "false");
  }

  function actualizarCatalogo() {
    let visibles = 0;
    tarjetas.forEach(function (tarjeta) {
      const numero = tarjeta.dataset.tarjeta;
      const ofertas = registros[numero];
      const propia = ofertas.find(function (oferta) {
        return oferta.propia;
      });
      tarjeta.hidden = vistaActual === "ofertas" && !propia;
      if (!tarjeta.hidden) visibles++;
      const ofertaVisible = vistaActual === "ofertas" ? propia : ofertas[0];
      tarjeta.querySelector(".etiqueta-importe").textContent =
        vistaActual === "ofertas" ? "Tu última oferta" : "Oferta más alta";
      tarjeta.querySelector(".importe-producto").textContent =
        ofertaVisible ? monedaSubasta.format(ofertaVisible.monto) : "";
      tarjeta.querySelector(".estado-producto").textContent = estadoProducto(numero);
    });
    document.getElementById("sin-ofertas").hidden = visibles > 0;
  }

  function mostrarCatalogo(personal) {
    vistaActual = personal ? "ofertas" : "catalogo";
    productoActual = null;
    ocultarDatos();
    vistaProducto.hidden = true;
    vistaCatalogo.hidden = false;
    document.getElementById("titulo-catalogo").textContent =
      personal ? "Mis ofertas" : "Productos en subasta";
    actualizarCatalogo();
  }

  function actualizarProducto() {
    const ofertas = registros[productoActual];
    document.getElementById("estado-detalle").textContent = estadoProducto(productoActual);
    document.getElementById("importe-actual").textContent = monedaSubasta.format(ofertas[0].monto);
    formularioImporte.hidden = terminoSubasta();
    formularioImporte.elements.importe.min = ofertas[0].monto + 1;
    botonOfertar.textContent = ofertas.some(function (oferta) {
      return oferta.propia;
    }) ? "Aumentar oferta" : "Ofertar";

    const lista = document.querySelector('[data-postores="' + productoActual + '"]');
    const plantilla = document.getElementById("plantilla-postor");
    lista.replaceChildren();
    ofertas.forEach(function (oferta) {
      const fila = plantilla.content.cloneNode(true);
      fila.querySelector(".nombre-postor").textContent = oferta.nombre + (oferta.propia ? " (vos)" : "");
      fila.querySelector(".monto-postor").textContent = monedaSubasta.format(oferta.monto);
      lista.appendChild(fila);
    });
  }

  function mostrarProducto(numero) {
    vistaActual = "producto";
    productoActual = numero;
    ocultarDatos();
    formularioImporte.reset();
    vistaCatalogo.hidden = true;
    vistaProducto.hidden = false;
    detalles.forEach(function (detalle) {
      detalle.hidden = detalle.dataset.detalle !== numero;
      if (!detalle.hidden) {
        document.getElementById("titulo-producto").textContent = detalle.querySelector("h2").textContent;
      }
    });
    listasPostores.forEach(function (lista) {
      lista.hidden = lista.dataset.postores !== numero;
    });
    actualizarProducto();
  }

  function avisarDatos(texto, campo) {
    campoPorCorregir = campo;
    document.getElementById("aviso-datos").textContent = texto;
    modalDatos.showModal();
  }

  contenidoSubasta.addEventListener("click", function (evento) {
    const boton = evento.target.closest("[data-producto]");
    if (boton) {
      mostrarProducto(boton.dataset.producto);
      document.getElementById("titulo-producto").focus();
    }
  });

  formularioImporte.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (terminoSubasta()) return;
    const importe = formularioImporte.elements.importe.valueAsNumber;
    if (!Number.isSafeInteger(importe) || importe <= registros[productoActual][0].monto || importe > 999999999) return;
    ocultarDatos();
    pendiente = { monto: importe };
    datosOferta.hidden = false;
    botonOfertar.setAttribute("aria-expanded", "true");
    formularioDatos.elements.vencimiento.min = new Date().toISOString().slice(0, 7);
    formularioDatos.elements.nombre.focus();
  });

  formularioDatos.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (terminoSubasta() || !pendiente) return;
    const campos = formularioDatos.elements;
    const incompleto = Array.from(campos).find(function (campo) {
      return campo.required && !campo.value.trim();
    });
    const incorrecto = Array.from(campos).find(function (campo) {
      return campo.willValidate && !campo.validity.valid;
    });
    if (incompleto || incorrecto) {
      const campo = incompleto || incorrecto;
      const etiqueta = campo.labels[0].textContent;
      avisarDatos(incompleto ? "Falta completar el campo " + etiqueta + ". Completalo para continuar." :
        "Revisá el campo " + etiqueta + " para continuar.", campo);
      return;
    }
    const tarjeta = campos.tarjeta.value.replace(/ /g, "");
    if (!/^[0-9]{13,19}$/.test(tarjeta)) {
      avisarDatos("Revisá el número de tarjeta. Debe contener entre 13 y 19 dígitos.", campos.tarjeta);
      return;
    }

    // Se guarda una referencia enmascarada de la tarjeta.
    pendiente = {
      monto: pendiente.monto,
      nombre: campos.nombre.value.trim() + " " + campos.apellido.value.trim(),
      correo: campos.correo.value.trim(),
      dni: campos.dni.value,
      titular: campos.titular.value.trim(),
      terminacion: tarjeta.slice(-4),
      vencimiento: campos.vencimiento.value,
      propia: true
    };
    document.getElementById("resumen-nombre").textContent = pendiente.nombre;
    document.getElementById("resumen-correo").textContent = pendiente.correo;
    document.getElementById("resumen-dni").textContent = pendiente.dni;
    document.getElementById("resumen-titular").textContent = pendiente.titular;
    document.getElementById("resumen-terminacion").textContent = pendiente.terminacion;
    document.getElementById("resumen-vencimiento").textContent = pendiente.vencimiento;
    document.getElementById("resumen-importe").textContent = monedaSubasta.format(pendiente.monto);
    formularioDatos.hidden = true;
    resumenOferta.hidden = false;
    document.getElementById("confirmar-oferta").focus();
  });

  // Si se cambia el importe, hay que volver a revisar los datos.
  formularioImporte.elements.importe.addEventListener("input", ocultarDatos);

  document.getElementById("editar-datos").addEventListener("click", function () {
    formularioDatos.hidden = false;
    resumenOferta.hidden = true;
    formularioDatos.elements.nombre.focus();
  });

  document.getElementById("confirmar-oferta").addEventListener("click", function () {
    if (!pendiente) return;
    if (terminoSubasta()) {
      ocultarDatos();
      actualizarProducto();
      mensajeSubasta.textContent = "La subasta finalizó. Ya no se pueden registrar ofertas.";
      return;
    }
    const ofertas = registros[productoActual];
    if (pendiente.monto <= ofertas[0].monto) {
      avisarDatos("Ingresá un importe superior a la oferta más alta.", formularioImporte.elements.importe);
      return;
    }
    ofertas.unshift(pendiente);
    guardarSubasta();
    mostrarProducto(productoActual);
    modalOferta.showModal();
  });

  document.getElementById("ver-catalogo").addEventListener("click", function () {
    mostrarCatalogo(false);
  });
  document.getElementById("ver-ofertas").addEventListener("click", function () {
    mostrarCatalogo(true);
  });
  document.getElementById("cerrar-modal").addEventListener("click", function () {
    modalOferta.close();
  });
  modalOferta.addEventListener("close", function () {
    document.getElementById(vistaProducto.hidden ? "titulo-catalogo" : "titulo-producto").focus();
  });
  document.getElementById("cerrar-aviso").addEventListener("click", function () {
    modalDatos.close();
  });
  modalDatos.addEventListener("close", function () {
    if (campoPorCorregir && !vistaProducto.hidden) campoPorCorregir.focus();
  });

  let cierreMostrado = false;
  function actualizarContadorSubasta() {
    const restante = Math.max(0, fechaCierre - Date.now());
    const dias = Math.floor(restante / 86400000);
    const horas = Math.floor(restante / 3600000) % 24;
    const minutos = Math.floor(restante / 60000) % 60;
    const segundos = Math.floor(restante / 1000) % 60;
    document.getElementById("contador-subasta").textContent = restante ?
      dias + " días · " + horas + " h · " + minutos + " min · " + segundos + " s" : "Subasta finalizada";
    if (!restante && !cierreMostrado) {
      cierreMostrado = true;
      ocultarDatos();
      if (productoActual) {
        actualizarProducto();
      } else {
        actualizarCatalogo();
      }
    }
  }

  window.addEventListener("storage", function (evento) {
    if (evento.key !== claveSubasta || !evento.newValue) return;
    try {
      const nuevos = JSON.parse(evento.newValue);
      const completos = tarjetas.every(function (tarjeta) {
        return Array.isArray(nuevos[tarjeta.dataset.tarjeta]) && nuevos[tarjeta.dataset.tarjeta].length;
      });
      if (!completos) return;
      registros = nuevos;
      if (productoActual) {
        actualizarProducto();
      } else {
        actualizarCatalogo();
      }
    } catch {
      mensajeSubasta.textContent = "No se pudo actualizar la lista de postores.";
    }
  });

  mostrarCatalogo(false);
  actualizarContadorSubasta();
  setInterval(actualizarContadorSubasta, 1000);
}

document.querySelectorAll("[data-carrusel]").forEach(function (carrusel) {
  const pista = carrusel.querySelector(".pista-carrusel");
  const botones = carrusel.querySelectorAll("[data-direccion]");

  function actualizarControles() {
    botones[0].disabled = pista.scrollLeft <= 1;
    botones[1].disabled = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 1;
  }

  botones.forEach(function (boton) {
    boton.addEventListener("click", function () {
      const movimiento = pista.clientWidth * Number(boton.dataset.direccion);
      const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      pista.scrollBy({ left: movimiento, behavior: reducirMovimiento ? "auto" : "smooth" });
    });
  });

  pista.addEventListener("scroll", actualizarControles);
  window.addEventListener("resize", actualizarControles);
  window.addEventListener("load", actualizarControles);
  actualizarControles();
});

const modalGracias = document.getElementById("modal-gracias");

if (modalGracias) {
  let formularioConfirmado = null;

  document.querySelectorAll("[data-gracias]").forEach(function (formulario) {
    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      const incompleto = Array.from(formulario.querySelectorAll("input, textarea")).find(function (campo) {
        return campo.required && !campo.value.trim();
      });
      if (incompleto) {
        incompleto.focus();
        return;
      }
      formularioConfirmado = formulario;
      document.getElementById("mensaje-gracias").textContent = formulario.dataset.gracias;
      modalGracias.showModal();
    });
  });

  document.getElementById("cerrar-gracias").addEventListener("click", function () {
    modalGracias.close();
  });

  modalGracias.addEventListener("close", function () {
    formularioConfirmado.querySelector("button[type=submit]").focus();
  });
}

// Abro y cierro la navegación en pantallas pequeñas.
const menuResponsive = document.querySelector(".menu-responsive");
const botonMenu = document.getElementById("boton-menu");

if (menuResponsive && botonMenu) {
  const pantallaPequena = window.matchMedia("(max-width: 767px)");

  function cerrarMenu() {
    menuResponsive.classList.remove("menu-abierto");
    botonMenu.setAttribute("aria-expanded", "false");
  }

  menuResponsive.classList.add("menu-listo");

  botonMenu.addEventListener("click", function () {
    const abierto = menuResponsive.classList.toggle("menu-abierto");
    botonMenu.setAttribute("aria-expanded", String(abierto));
  });

  menuResponsive.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && menuResponsive.classList.contains("menu-abierto")) {
      cerrarMenu();
      botonMenu.focus();
    }
  });

  menuResponsive.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
  });

  // Al cambiar entre escritorio y celular, el menú vuelve a su estado inicial.
  pantallaPequena.addEventListener("change", function () {
    const focoEnEnlace = menuResponsive.querySelector("ul").contains(document.activeElement);
    const focoEnBoton = document.activeElement === botonMenu;
    cerrarMenu();
    if (pantallaPequena.matches && focoEnEnlace) {
      botonMenu.focus();
    }
    if (!pantallaPequena.matches && focoEnBoton) {
      menuResponsive.querySelector("a").focus();
    }
  });
}
