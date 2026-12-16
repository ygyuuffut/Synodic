/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Upgrade presentation only. Native boon records, effects and callbacks stay intact. */
(function () {
  "use strict";
  var symbols = Object.freeze({
    max_hp: "🤍", energy: "🪫", chaos_cap: "🔥", grace_cap: "🪷",
    str: "⚔", draw: "💽", heal: "🛠", max_hp_2: "🪖",
    atk_2: "🧪", heal_2: "💊", draw_2: "🍀"
  });
  // Artwork from the named upgrade samples in Lavender / Cards-Display.
  var cardArt = Object.freeze({
    max_hp: "M0.5,-0.091C0.404,-0.115 0.324,-0.169 0.261,-0.254C0.198,-0.339 0.167,-0.433 0.167,-0.536L0.167,-0.781L0.5,-0.909L0.833,-0.781L0.833,-0.536C0.833,-0.433 0.802,-0.339 0.739,-0.254C0.676,-0.169 0.596,-0.115 0.5,-0.091ZM0.5,-0.181C0.571,-0.204 0.63,-0.249 0.677,-0.315C0.724,-0.381 0.747,-0.455 0.747,-0.536L0.747,-0.722L0.5,-0.816L0.253,-0.722L0.253,-0.536C0.253,-0.455 0.276,-0.381 0.323,-0.315C0.37,-0.249 0.429,-0.204 0.5,-0.181Z",
    energy: "M0.333,-0.091C0.321,-0.091 0.311,-0.095 0.302,-0.104C0.294,-0.112 0.29,-0.122 0.29,-0.134L0.29,-0.79C0.29,-0.802 0.294,-0.813 0.302,-0.821C0.311,-0.829 0.321,-0.833 0.333,-0.833L0.419,-0.833L0.419,-0.908L0.581,-0.908L0.581,-0.833L0.667,-0.833C0.679,-0.833 0.689,-0.829 0.698,-0.821C0.706,-0.813 0.71,-0.802 0.71,-0.79L0.71,-0.134C0.71,-0.122 0.706,-0.112 0.698,-0.104C0.689,-0.095 0.679,-0.091 0.667,-0.091L0.333,-0.091ZM0.376,-0.502L0.624,-0.502L0.624,-0.747L0.376,-0.747L0.376,-0.502Z",
    chaos_cap: "M0.281,-0.4C0.281,-0.372 0.287,-0.344 0.299,-0.319C0.31,-0.293 0.326,-0.269 0.347,-0.249C0.346,-0.251 0.346,-0.254 0.345,-0.257C0.345,-0.26 0.345,-0.262 0.345,-0.265C0.346,-0.283 0.35,-0.299 0.357,-0.314C0.364,-0.33 0.373,-0.343 0.384,-0.356L0.5,-0.486L0.616,-0.356C0.627,-0.343 0.636,-0.329 0.643,-0.313C0.65,-0.298 0.654,-0.282 0.655,-0.265C0.655,-0.262 0.655,-0.26 0.655,-0.256C0.654,-0.253 0.654,-0.25 0.653,-0.248C0.674,-0.266 0.69,-0.289 0.701,-0.315C0.713,-0.342 0.719,-0.37 0.719,-0.4C0.719,-0.434 0.713,-0.467 0.702,-0.5C0.69,-0.533 0.674,-0.564 0.653,-0.592C0.641,-0.585 0.629,-0.579 0.616,-0.575C0.604,-0.572 0.59,-0.57 0.575,-0.57C0.54,-0.57 0.508,-0.58 0.48,-0.601C0.452,-0.622 0.434,-0.649 0.424,-0.684C0.401,-0.662 0.381,-0.639 0.363,-0.616C0.346,-0.593 0.331,-0.57 0.318,-0.546C0.306,-0.522 0.297,-0.497 0.291,-0.473C0.285,-0.448 0.281,-0.424 0.281,-0.4ZM0.5,-0.357L0.448,-0.298C0.443,-0.291 0.438,-0.284 0.435,-0.276C0.432,-0.269 0.43,-0.261 0.43,-0.251C0.43,-0.232 0.437,-0.215 0.45,-0.202C0.464,-0.188 0.48,-0.181 0.5,-0.181C0.52,-0.181 0.536,-0.188 0.55,-0.202C0.563,-0.215 0.57,-0.232 0.57,-0.251C0.57,-0.26 0.568,-0.269 0.565,-0.277C0.562,-0.284 0.557,-0.292 0.552,-0.298L0.5,-0.357ZM0.505,-0.858L0.505,-0.726C0.505,-0.707 0.512,-0.69 0.525,-0.676C0.539,-0.663 0.555,-0.656 0.575,-0.656C0.586,-0.656 0.596,-0.658 0.606,-0.663C0.615,-0.668 0.623,-0.674 0.63,-0.682L0.649,-0.706C0.695,-0.679 0.733,-0.637 0.762,-0.579C0.791,-0.522 0.805,-0.462 0.805,-0.4C0.805,-0.315 0.775,-0.243 0.716,-0.184C0.657,-0.125 0.585,-0.095 0.5,-0.095C0.415,-0.095 0.343,-0.125 0.284,-0.184C0.225,-0.243 0.195,-0.315 0.195,-0.4C0.195,-0.479 0.222,-0.559 0.277,-0.64C0.331,-0.721 0.407,-0.794 0.505,-0.858Z",
    grace_cap: "M0.322,-0.733L0.437,-0.881C0.445,-0.892 0.455,-0.9 0.466,-0.905C0.477,-0.91 0.489,-0.913 0.501,-0.913C0.513,-0.913 0.524,-0.91 0.535,-0.905C0.546,-0.899 0.556,-0.892 0.564,-0.881L0.679,-0.733L0.853,-0.676C0.871,-0.67 0.884,-0.66 0.894,-0.646C0.903,-0.632 0.908,-0.616 0.908,-0.6C0.908,-0.592 0.907,-0.584 0.905,-0.576C0.903,-0.568 0.899,-0.56 0.894,-0.552L0.782,-0.395L0.786,-0.227C0.786,-0.204 0.778,-0.184 0.762,-0.168C0.746,-0.152 0.727,-0.144 0.704,-0.144C0.703,-0.144 0.697,-0.145 0.684,-0.147L0.5,-0.198L0.316,-0.147C0.312,-0.146 0.309,-0.145 0.305,-0.144C0.302,-0.144 0.299,-0.144 0.296,-0.144C0.274,-0.144 0.254,-0.152 0.238,-0.168C0.221,-0.184 0.214,-0.204 0.214,-0.227L0.219,-0.395L0.106,-0.552C0.101,-0.56 0.097,-0.567 0.095,-0.575C0.093,-0.583 0.092,-0.59 0.092,-0.599C0.092,-0.616 0.096,-0.632 0.106,-0.646C0.116,-0.66 0.13,-0.67 0.148,-0.676L0.322,-0.733ZM0.373,-0.659L0.181,-0.595L0.305,-0.421L0.301,-0.232L0.5,-0.288L0.7,-0.233L0.695,-0.422L0.819,-0.596L0.626,-0.659L0.5,-0.821L0.373,-0.659Z",
    str: "M0.774,-0.116L0.656,-0.233L0.568,-0.146L0.534,-0.18C0.517,-0.196 0.509,-0.217 0.509,-0.241C0.509,-0.264 0.517,-0.285 0.534,-0.302L0.701,-0.469C0.718,-0.486 0.739,-0.494 0.762,-0.494C0.786,-0.494 0.807,-0.486 0.824,-0.469L0.857,-0.435L0.77,-0.347L0.888,-0.23C0.896,-0.222 0.901,-0.211 0.901,-0.2C0.901,-0.188 0.896,-0.178 0.888,-0.169L0.835,-0.116C0.827,-0.107 0.816,-0.102 0.805,-0.102C0.793,-0.102 0.783,-0.107 0.774,-0.116ZM0.906,-0.749L0.461,-0.304L0.472,-0.293C0.486,-0.276 0.492,-0.257 0.491,-0.235C0.49,-0.214 0.481,-0.195 0.466,-0.18L0.432,-0.146L0.345,-0.233L0.227,-0.116C0.218,-0.107 0.208,-0.102 0.196,-0.102C0.184,-0.102 0.174,-0.107 0.165,-0.116L0.113,-0.168C0.104,-0.176 0.1,-0.187 0.1,-0.198C0.1,-0.21 0.104,-0.22 0.113,-0.229L0.23,-0.347L0.143,-0.435L0.175,-0.468C0.191,-0.484 0.209,-0.492 0.231,-0.494C0.253,-0.495 0.272,-0.489 0.288,-0.475L0.302,-0.462L0.748,-0.909L0.906,-0.909L0.906,-0.749ZM0.37,-0.593L0.391,-0.614L0.411,-0.633L0.391,-0.614L0.37,-0.593ZM0.311,-0.534L0.094,-0.751L0.094,-0.909L0.255,-0.909L0.47,-0.693L0.411,-0.633L0.219,-0.825L0.178,-0.825L0.178,-0.786L0.37,-0.593L0.311,-0.534ZM0.403,-0.365L0.822,-0.784L0.822,-0.825L0.783,-0.825L0.364,-0.404L0.403,-0.365ZM0.403,-0.365L0.383,-0.385L0.364,-0.404L0.383,-0.385L0.403,-0.365Z",
    draw: "M0.176,-0.142C0.153,-0.142 0.133,-0.15 0.115,-0.167C0.098,-0.184 0.09,-0.205 0.09,-0.228L0.09,-0.772C0.09,-0.796 0.098,-0.816 0.115,-0.833C0.133,-0.85 0.153,-0.858 0.176,-0.858L0.72,-0.858C0.743,-0.858 0.764,-0.85 0.781,-0.833C0.798,-0.816 0.806,-0.796 0.806,-0.772L0.806,-0.7L0.91,-0.7L0.91,-0.621L0.806,-0.621L0.806,-0.539L0.91,-0.539L0.91,-0.461L0.806,-0.461L0.806,-0.379L0.91,-0.379L0.91,-0.3L0.806,-0.3L0.806,-0.228C0.806,-0.205 0.798,-0.184 0.781,-0.167C0.764,-0.15 0.743,-0.142 0.72,-0.142L0.176,-0.142ZM0.176,-0.228L0.72,-0.228L0.72,-0.772L0.176,-0.772L0.176,-0.228ZM0.248,-0.3L0.448,-0.3L0.448,-0.45L0.248,-0.45L0.248,-0.3ZM0.498,-0.6L0.648,-0.6L0.648,-0.7L0.498,-0.7L0.498,-0.6ZM0.248,-0.5L0.448,-0.5L0.448,-0.7L0.248,-0.7L0.248,-0.5ZM0.498,-0.3L0.648,-0.3L0.648,-0.55L0.498,-0.55L0.498,-0.3ZM0.176,-0.772L0.176,-0.228L0.176,-0.772Z",
    heal: "M0.782,-0.142L0.553,-0.371L0.629,-0.447L0.858,-0.218L0.782,-0.142ZM0.218,-0.142L0.141,-0.218L0.424,-0.5L0.356,-0.568L0.317,-0.528L0.266,-0.579L0.266,-0.509L0.237,-0.48L0.113,-0.604L0.142,-0.633L0.212,-0.633L0.178,-0.668L0.33,-0.821C0.342,-0.833 0.356,-0.842 0.372,-0.849C0.388,-0.855 0.404,-0.858 0.422,-0.858C0.439,-0.858 0.455,-0.855 0.471,-0.849C0.487,-0.842 0.501,-0.833 0.513,-0.821L0.421,-0.73L0.47,-0.681L0.432,-0.644L0.5,-0.576L0.586,-0.662C0.583,-0.671 0.58,-0.68 0.578,-0.689C0.576,-0.698 0.575,-0.707 0.575,-0.717C0.575,-0.756 0.589,-0.789 0.616,-0.817C0.644,-0.844 0.677,-0.858 0.716,-0.858C0.727,-0.858 0.737,-0.857 0.747,-0.855C0.757,-0.852 0.766,-0.849 0.776,-0.845L0.685,-0.754L0.753,-0.686L0.844,-0.777C0.849,-0.768 0.853,-0.758 0.855,-0.748C0.857,-0.738 0.858,-0.727 0.858,-0.717C0.858,-0.678 0.844,-0.644 0.817,-0.617C0.789,-0.59 0.755,-0.577 0.716,-0.577C0.707,-0.577 0.698,-0.577 0.689,-0.579C0.68,-0.581 0.671,-0.584 0.662,-0.588L0.218,-0.142Z",
    max_hp_2: "M0.5,-0.091C0.404,-0.115 0.324,-0.169 0.261,-0.254C0.198,-0.339 0.167,-0.433 0.167,-0.536L0.167,-0.781L0.5,-0.909L0.833,-0.781L0.833,-0.536C0.833,-0.433 0.802,-0.339 0.739,-0.254C0.676,-0.169 0.596,-0.115 0.5,-0.091ZM0.5,-0.181C0.566,-0.203 0.621,-0.243 0.666,-0.301C0.71,-0.36 0.736,-0.426 0.744,-0.5L0.5,-0.5L0.5,-0.816L0.253,-0.722L0.253,-0.536C0.253,-0.531 0.253,-0.524 0.254,-0.518C0.255,-0.512 0.255,-0.506 0.256,-0.5L0.5,-0.5L0.5,-0.181Z",
    atk_2: "M0.599,-0.531L0.401,-0.531C0.396,-0.52 0.391,-0.511 0.384,-0.502C0.377,-0.494 0.369,-0.487 0.359,-0.481L0.395,-0.174L0.605,-0.174L0.642,-0.481C0.632,-0.487 0.624,-0.494 0.617,-0.502C0.609,-0.511 0.604,-0.52 0.599,-0.531ZM0.382,-0.691L0.368,-0.651C0.375,-0.645 0.382,-0.639 0.387,-0.632C0.392,-0.625 0.397,-0.618 0.4,-0.61L0.6,-0.61C0.603,-0.618 0.608,-0.626 0.613,-0.633C0.618,-0.64 0.625,-0.646 0.632,-0.651L0.618,-0.691L0.382,-0.691ZM0.398,-0.09C0.376,-0.09 0.357,-0.097 0.34,-0.112C0.324,-0.127 0.315,-0.145 0.312,-0.167L0.272,-0.505C0.271,-0.511 0.272,-0.516 0.275,-0.521C0.277,-0.526 0.281,-0.529 0.285,-0.533L0.317,-0.553C0.319,-0.555 0.321,-0.557 0.323,-0.561C0.324,-0.564 0.325,-0.567 0.325,-0.571C0.325,-0.574 0.324,-0.577 0.323,-0.58C0.321,-0.582 0.318,-0.585 0.316,-0.587L0.287,-0.606C0.282,-0.61 0.278,-0.614 0.277,-0.62C0.275,-0.625 0.275,-0.631 0.276,-0.638L0.315,-0.754C0.317,-0.761 0.32,-0.766 0.325,-0.769C0.331,-0.773 0.337,-0.775 0.343,-0.775L0.458,-0.775L0.458,-0.825L0.396,-0.825L0.396,-0.909L0.604,-0.909L0.604,-0.825L0.542,-0.825L0.542,-0.775L0.657,-0.775C0.664,-0.775 0.67,-0.773 0.675,-0.769C0.68,-0.765 0.684,-0.759 0.685,-0.753L0.723,-0.638C0.725,-0.632 0.725,-0.626 0.723,-0.62C0.722,-0.614 0.718,-0.609 0.712,-0.605L0.684,-0.587C0.681,-0.586 0.679,-0.583 0.677,-0.581C0.675,-0.578 0.674,-0.575 0.674,-0.571C0.674,-0.567 0.675,-0.564 0.677,-0.561C0.679,-0.559 0.681,-0.556 0.683,-0.554L0.715,-0.533C0.72,-0.53 0.723,-0.526 0.726,-0.521C0.728,-0.516 0.729,-0.51 0.728,-0.504L0.688,-0.166C0.685,-0.145 0.676,-0.127 0.66,-0.112C0.643,-0.097 0.624,-0.09 0.602,-0.09L0.398,-0.09Z",
    heal_2: "M0.225,-0.142C0.19,-0.142 0.165,-0.157 0.15,-0.189C0.134,-0.22 0.137,-0.249 0.159,-0.276L0.367,-0.528L0.367,-0.769L0.337,-0.769C0.325,-0.769 0.315,-0.773 0.306,-0.782C0.298,-0.79 0.294,-0.801 0.294,-0.812C0.294,-0.824 0.298,-0.835 0.306,-0.843C0.315,-0.852 0.325,-0.856 0.337,-0.856L0.663,-0.856C0.675,-0.856 0.685,-0.852 0.694,-0.843C0.702,-0.835 0.706,-0.824 0.706,-0.812C0.706,-0.801 0.702,-0.79 0.694,-0.782C0.685,-0.773 0.675,-0.769 0.663,-0.769L0.633,-0.769L0.633,-0.528L0.841,-0.276C0.863,-0.249 0.867,-0.22 0.851,-0.189C0.836,-0.157 0.81,-0.142 0.775,-0.142L0.225,-0.142ZM0.338,-0.278L0.662,-0.278L0.538,-0.43L0.462,-0.43L0.338,-0.278ZM0.231,-0.228L0.769,-0.228L0.547,-0.499L0.547,-0.769L0.453,-0.769L0.453,-0.499L0.231,-0.228Z",
    draw_2: "M0.774,-0.685L0.704,-0.65C0.697,-0.646 0.69,-0.647 0.683,-0.652C0.677,-0.656 0.675,-0.662 0.676,-0.67L0.69,-0.746C0.69,-0.749 0.69,-0.752 0.688,-0.754C0.687,-0.757 0.685,-0.759 0.683,-0.761L0.627,-0.815C0.622,-0.821 0.62,-0.827 0.623,-0.834C0.625,-0.842 0.63,-0.846 0.638,-0.847L0.717,-0.858C0.717,-0.858 0.722,-0.861 0.731,-0.868L0.765,-0.937C0.769,-0.944 0.775,-0.947 0.783,-0.947C0.792,-0.947 0.798,-0.944 0.801,-0.937L0.835,-0.868C0.836,-0.867 0.841,-0.864 0.85,-0.858L0.929,-0.847C0.937,-0.846 0.942,-0.842 0.944,-0.834C0.946,-0.827 0.945,-0.821 0.939,-0.815L0.883,-0.761C0.882,-0.76 0.88,-0.755 0.877,-0.746L0.89,-0.67C0.892,-0.662 0.889,-0.656 0.883,-0.651C0.876,-0.647 0.869,-0.646 0.862,-0.65L0.793,-0.685C0.792,-0.686 0.786,-0.686 0.774,-0.685ZM0.601,-0.142L0.423,-0.142C0.385,-0.142 0.351,-0.152 0.321,-0.173C0.292,-0.193 0.27,-0.22 0.256,-0.253C0.269,-0.258 0.282,-0.264 0.295,-0.27C0.308,-0.277 0.321,-0.283 0.334,-0.29C0.341,-0.272 0.352,-0.257 0.369,-0.245C0.385,-0.234 0.403,-0.228 0.423,-0.228L0.601,-0.228C0.628,-0.228 0.65,-0.237 0.669,-0.256C0.688,-0.275 0.697,-0.297 0.697,-0.324L0.697,-0.531L0.783,-0.531L0.783,-0.323C0.783,-0.273 0.766,-0.23 0.73,-0.194C0.695,-0.159 0.652,-0.142 0.601,-0.142ZM0.156,-0.306C0.13,-0.306 0.11,-0.313 0.095,-0.328C0.079,-0.342 0.072,-0.361 0.072,-0.386C0.072,-0.432 0.091,-0.48 0.13,-0.532C0.168,-0.584 0.206,-0.627 0.242,-0.662L0.242,-0.677C0.242,-0.727 0.259,-0.77 0.294,-0.806C0.33,-0.841 0.373,-0.858 0.423,-0.858L0.531,-0.858L0.531,-0.772L0.423,-0.772C0.397,-0.772 0.374,-0.763 0.356,-0.744C0.337,-0.725 0.328,-0.703 0.328,-0.676L0.328,-0.452C0.368,-0.473 0.408,-0.496 0.446,-0.52C0.485,-0.543 0.523,-0.569 0.56,-0.595C0.567,-0.601 0.574,-0.602 0.58,-0.601C0.586,-0.599 0.591,-0.596 0.595,-0.591C0.6,-0.586 0.602,-0.581 0.602,-0.574C0.602,-0.567 0.598,-0.561 0.591,-0.555C0.56,-0.532 0.521,-0.502 0.474,-0.468C0.428,-0.433 0.379,-0.401 0.328,-0.372C0.303,-0.358 0.275,-0.343 0.245,-0.329C0.214,-0.314 0.184,-0.306 0.156,-0.306ZM0.16,-0.39C0.174,-0.39 0.188,-0.392 0.202,-0.395C0.215,-0.399 0.229,-0.404 0.242,-0.409L0.242,-0.517C0.218,-0.493 0.199,-0.471 0.187,-0.451C0.174,-0.431 0.165,-0.41 0.16,-0.39Z"
  });
  window.MOONSHINE_UPGRADE_SYMBOLS = symbols;
  var badge = "📀";
  var originals = new Map();
  var triggers = new Map();
  var glyphLoads = new Map();
  var context;
  function mobile() { return viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui"); }
  function recordForTitle(title) {
    return (surface.STG_BOONS || []).concat(surface.STG_STOMACH_BOONS || [])
      .find(function (boon) { return boon.title === title.trim(); });
  }
  function symbolForTitle(title) {
    var boon = recordForTitle(title);
    return boon && (symbols[boon.id] || boon.icon) || badge;
  }
  function cardSymbol(id) {
    if (!Object.prototype.hasOwnProperty.call(cardArt, id)) return MOONSHINE_SYMBOLS.outlined("deployed_code");
    var ns = "http://www.w3.org/2000/svg";
    var icon = viewDocument.createElementNS(ns, "svg");
    var path = viewDocument.createElementNS(ns, "path");
    icon.setAttribute("viewBox", "0 -.944 1 1");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    path.setAttribute("d", cardArt[id]);
    path.setAttribute("fill", "currentColor");
    icon.appendChild(path);
    return icon;
  }
  function cardSymbolForTitle(title) {
    var record = recordForTitle(title);
    return cardSymbol(record && record.id);
  }
  function loadGlyph(text) {
    if (!glyphLoads.has(text)) {
      glyphLoads.set(text, LUNAR.api.moonshine.fonts.load('emoji'));
    }
    return glyphLoads.get(text);
  }
  function fitSymbol(icon) {
    if (!icon.isConnected) return;
    var glyph = icon.firstElementChild;
    if (!glyph) return;
    var style = getComputedStyle(glyph);
    var key = style.fontSize + ":" + icon._stgNotoReady;
    if (icon._stgFitKey === key) return;
    icon._stgFitKey = key;
    if (!context) context = viewDocument.createElement("canvas").getContext("2d");
    context.font = '400 ' + style.fontSize + ' ' + style.fontFamily;
    var m = context.measureText(glyph.textContent);
    // CSS centers the line box; compensate for the glyph's actual ink bounds.
    var x = (m.width + m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    var y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent
      - m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 2;
    if (Number.isFinite(x) && Number.isFinite(y)) {
      glyph.style.transform = "translate(" + x.toFixed(2) + "px," + y.toFixed(2) + "px)";
    }
  }
  function createSymbol(text) {
    var icon = viewDocument.createElement("span");
    icon.className = "stg-mu-symbol";
    icon.setAttribute("aria-hidden", "true");
    var glyph = viewDocument.createElement("span");
    glyph.className = "stg-mu-glyph";
    glyph.textContent = text;
    icon.appendChild(glyph);
    requestAnimationFrame(function () { fitSymbol(icon); });
    loadGlyph(text).then(function (ready) { icon._stgNotoReady = ready; fitSymbol(icon); });
    return icon;
  }
  function decorate(icon, title) {
    var boon = recordForTitle(title);
    if (!boon || !symbols[boon.id]) return; // Unmapped future/stomach boons retain native art.
    if (!originals.has(icon)) originals.set(icon, Array.from(icon.childNodes));
    if (icon.dataset.stgUpgradeId !== boon.id) {
      icon.textContent = symbols[boon.id];
      icon.dataset.stgUpgradeId = boon.id;
      icon.classList.add("stg-mu-inline-symbol");
      loadGlyph(symbols[boon.id]);
    }
  }
  function bindPreview(chip, title) {
    var boon = recordForTitle(title);
    if (!boon || !symbols[boon.id] || triggers.has(chip)) return;
    var state = { role: chip.getAttribute("role"), tabindex: chip.getAttribute("tabindex"),
      label: chip.getAttribute("aria-label") };
    function open(event) {
      if (!mobile() || (event.type === "keydown" && event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      event.stopPropagation();
      if (typeof surface.stgForceHideTip === "function") surface.stgForceHideTip();
      if (typeof surface.stgRsBoonPopup === "function") surface.stgRsBoonPopup(boon.id);
    }
    state.open = open;
    triggers.set(chip, state);
    chip.setAttribute("role", "button");
    chip.setAttribute("tabindex", "0");
    chip.setAttribute("aria-label", "View upgrade: " + boon.title);
    chip.addEventListener("click", open);
    chip.addEventListener("keydown", open);
  }
  function sync() {
    if (!mobile()) return;
    originals.forEach(function (_nodes, icon) { if (!icon.isConnected) originals.delete(icon); });
    triggers.forEach(function (_state, chip) { if (!chip.isConnected) triggers.delete(chip); });
    var pairs = [
      [".blessing-card", ".blessing-card-icon", ".blessing-card-title"],
      [".lgc-upg-card", ".lgc-upg-icon", ".lgc-upg-title"],
      [".stg-picker-card.pk-boon", ".stg-picker-art--boon", ".stg-picker-name"]
    ];
    pairs.forEach(function (pair) {
      viewDocument.querySelectorAll(pair[0]).forEach(function (card) {
        var icon = card.querySelector(pair[1]), title = card.querySelector(pair[2]);
        if (icon && title) decorate(icon, title.textContent);
      });
    });
    viewDocument.querySelectorAll(".stg-relic-chip").forEach(function (chip) {
      var icon = chip.querySelector(".stg-relic-chip-icon");
      var title = (chip.getAttribute("data-tip") || "").split(" — ")[0];
      if (icon) decorate(icon, title);
      bindPreview(chip, title);
    });
    viewDocument.querySelectorAll(".stg-rsd-boon").forEach(function (chip) {
      var icon = chip.querySelector(".stg-rsd-cost");
      var title = Array.from(chip.childNodes).filter(function (n) { return n.nodeType === 3; })
        .map(function (n) { return n.textContent; }).join("");
      if (icon) decorate(icon, title);
    });
    viewDocument.querySelectorAll(".stg-mu-symbol").forEach(fitSymbol);
  }
  function mount() {
    ["stgUpgradeRender", "stgBlessingRender", "stgStomachFateRender", "stgRenderGutVisionPicker",
      "stgShowRewardPicker", "stgToggleRelicTray", "stgShowRunStats", "stgRsBoonPopup"].forEach(function (name) {
      var original = surface[name];
      if (typeof original !== "function" || original._stgMobileUpgradeHook) return;
      var wrapped = function () {
        var result = original.apply(this, arguments);
        sync();
        return result;
      };
      wrapped._stgMobileUpgradeHook = true;
      surface[name] = wrapped;
    });
    sync();
  }
  function cleanup() {
    originals.forEach(function (nodes, icon) {
      if (!icon.isConnected) return;
      icon.replaceChildren.apply(icon, nodes);
      icon.classList.remove("stg-mu-inline-symbol");
      delete icon.dataset.stgUpgradeId;
    });
    originals.clear();
    triggers.forEach(function (state, chip) {
      chip.removeEventListener("click", state.open);
      chip.removeEventListener("keydown", state.open);
      [["role", state.role], ["tabindex", state.tabindex], ["aria-label", state.label]].forEach(function (attr) {
        if (attr[1] === null) chip.removeAttribute(attr[0]);
        else chip.setAttribute(attr[0], attr[1]);
      });
    });
    triggers.clear();
  }
  surface.STG_MOBILE_UPGRADES = { symbols: symbols, badge: badge, symbolForTitle: symbolForTitle,
    cardSymbol: cardSymbol, cardSymbolForTitle: cardSymbolForTitle,
    createSymbol: createSymbol, fitSymbol: fitSymbol, mount: mount, cleanup: cleanup };
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
