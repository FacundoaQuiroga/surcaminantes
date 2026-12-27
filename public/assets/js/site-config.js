// Contactos comerciales de Sur Caminantes. Completar antes de habilitar consultas.
// whatsappNumber: código de país, sin + ni espacios. Ejemplo de formato: 569XXXXXXXX.
// contactEmail: dirección comercial que recibirá las consultas por correo.
// Por seguridad no inventamos destinos; los botones sin contacto configurado estarán deshabilitados.
window.SUR_CONFIG = {
  whatsappNumber: '56967751739',
  contactEmail: 'surcaminantes@gmail.com'
};

// Floating commercial links on all pages; transport contacts remain untouched.
document.addEventListener('click',function(e){const a=e.target.closest?.('#floatingWhatsapp');if(!a)return;e.preventDefault();e.stopImmediatePropagation();const msg=document.documentElement.lang==='en'?'Hello! I would like more information about Sur Caminantes tours and experiences in Futaleufú.':'¡Hola! Me gustaría recibir más información sobre los tours y experiencias de Sur Caminantes en Futaleufú.';window.open('https://wa.me/'+window.SUR_CONFIG.whatsappNumber+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');},true);
