/* Reusable action rows, icon/price cards and rich-text preview; presentation only. */
(function(){'use strict';var C=window.MOONSHINE_COMPONENTS;
 // Glyph contours from the Lavender master Story Accordion samples.
 var actionGlyphs=Object.freeze({
  // M-ACC Story---STG and Story---Completed-Chat.
  slay:'M0.774,-0.116L0.656,-0.233L0.568,-0.146L0.534,-0.18C0.517,-0.196 0.509,-0.217 0.509,-0.241C0.509,-0.264 0.517,-0.285 0.534,-0.302L0.701,-0.469C0.718,-0.486 0.739,-0.494 0.762,-0.494C0.786,-0.494 0.807,-0.486 0.824,-0.469L0.857,-0.435L0.77,-0.347L0.888,-0.23C0.896,-0.222 0.901,-0.211 0.901,-0.2C0.901,-0.188 0.896,-0.178 0.888,-0.169L0.835,-0.116C0.827,-0.107 0.816,-0.102 0.805,-0.102C0.793,-0.102 0.783,-0.107 0.774,-0.116ZM0.906,-0.749L0.461,-0.304L0.472,-0.293C0.486,-0.276 0.492,-0.257 0.491,-0.235C0.49,-0.214 0.481,-0.195 0.466,-0.18L0.432,-0.146L0.345,-0.233L0.227,-0.116C0.218,-0.107 0.208,-0.102 0.196,-0.102C0.184,-0.102 0.174,-0.107 0.165,-0.116L0.113,-0.168C0.104,-0.176 0.1,-0.187 0.1,-0.198C0.1,-0.21 0.104,-0.22 0.113,-0.229L0.23,-0.347L0.143,-0.435L0.175,-0.468C0.191,-0.484 0.209,-0.492 0.231,-0.494C0.253,-0.495 0.272,-0.489 0.288,-0.475L0.302,-0.462L0.748,-0.909L0.906,-0.909L0.906,-0.749ZM0.37,-0.593L0.391,-0.614L0.411,-0.633L0.391,-0.614L0.37,-0.593ZM0.311,-0.534L0.094,-0.751L0.094,-0.909L0.255,-0.909L0.47,-0.693L0.411,-0.633L0.219,-0.825L0.178,-0.825L0.178,-0.786L0.37,-0.593L0.311,-0.534ZM0.403,-0.365L0.822,-0.784L0.822,-0.825L0.783,-0.825L0.364,-0.404L0.403,-0.365ZM0.403,-0.365L0.383,-0.385L0.364,-0.404L0.383,-0.385L0.403,-0.365Z',
  spent:'M0.822,-0.248L0.822,-0.822L0.289,-0.822L0.203,-0.908L0.822,-0.908C0.846,-0.908 0.866,-0.9 0.883,-0.883C0.9,-0.866 0.908,-0.846 0.908,-0.822L0.908,-0.328C0.908,-0.306 0.9,-0.287 0.882,-0.271C0.865,-0.256 0.845,-0.248 0.822,-0.248ZM0.836,-0.053L0.647,-0.242L0.242,-0.242L0.092,-0.092L0.092,-0.798L0.046,-0.843L0.102,-0.899L0.891,-0.109L0.836,-0.053ZM0.178,-0.711L0.178,-0.304L0.202,-0.328L0.56,-0.328L0.178,-0.711Z',
  // 020 Gilly, Action-Tab-32px, five paths from the Talk artboard.
  'topic-talk':'M0.321,-0.525C0.335,-0.525 0.347,-0.53 0.356,-0.539C0.366,-0.549 0.371,-0.561 0.371,-0.575C0.371,-0.589 0.366,-0.601 0.357,-0.61C0.347,-0.62 0.335,-0.625 0.321,-0.625C0.307,-0.625 0.295,-0.62 0.285,-0.611C0.276,-0.601 0.271,-0.589 0.271,-0.575C0.271,-0.561 0.276,-0.549 0.285,-0.54C0.295,-0.53 0.306,-0.525 0.321,-0.525ZM0.5,-0.525C0.514,-0.525 0.526,-0.53 0.535,-0.539C0.545,-0.549 0.55,-0.561 0.55,-0.575C0.55,-0.589 0.545,-0.601 0.536,-0.61C0.526,-0.62 0.514,-0.625 0.5,-0.625C0.486,-0.625 0.474,-0.62 0.465,-0.611C0.455,-0.601 0.45,-0.589 0.45,-0.575C0.45,-0.561 0.455,-0.549 0.464,-0.54C0.474,-0.53 0.486,-0.525 0.5,-0.525ZM0.679,-0.525C0.693,-0.525 0.705,-0.53 0.715,-0.539C0.724,-0.549 0.729,-0.561 0.729,-0.575C0.729,-0.589 0.724,-0.601 0.715,-0.61C0.705,-0.62 0.694,-0.625 0.679,-0.625C0.665,-0.625 0.653,-0.62 0.644,-0.611C0.634,-0.601 0.629,-0.589 0.629,-0.575C0.629,-0.561 0.634,-0.549 0.643,-0.54C0.653,-0.53 0.665,-0.525 0.679,-0.525ZM0.065,-0.065L0.065,-0.812C0.065,-0.847 0.076,-0.876 0.1,-0.9C0.124,-0.924 0.153,-0.935 0.188,-0.935L0.812,-0.935C0.847,-0.935 0.876,-0.924 0.9,-0.9C0.924,-0.876 0.935,-0.847 0.935,-0.812L0.935,-0.338C0.935,-0.303 0.924,-0.274 0.9,-0.25C0.876,-0.226 0.847,-0.215 0.812,-0.215L0.215,-0.215L0.065,-0.065ZM0.183,-0.338L0.812,-0.338L0.812,-0.812L0.188,-0.812L0.188,-0.341L0.183,-0.338ZM0.188,-0.338L0.188,-0.812L0.188,-0.338Z',
  'topic-grace':'M0.45,-0.139L0.349,-0.228C0.288,-0.282 0.238,-0.329 0.199,-0.369C0.159,-0.41 0.128,-0.446 0.104,-0.479C0.081,-0.512 0.065,-0.543 0.055,-0.571C0.046,-0.599 0.041,-0.628 0.041,-0.658C0.041,-0.723 0.063,-0.777 0.107,-0.821C0.15,-0.865 0.204,-0.887 0.267,-0.887C0.302,-0.887 0.335,-0.88 0.367,-0.866C0.4,-0.852 0.427,-0.833 0.45,-0.807C0.473,-0.833 0.5,-0.852 0.53,-0.866C0.561,-0.88 0.594,-0.887 0.628,-0.887C0.684,-0.887 0.733,-0.87 0.776,-0.836C0.818,-0.802 0.844,-0.759 0.855,-0.706L0.764,-0.706C0.754,-0.733 0.737,-0.756 0.713,-0.774C0.689,-0.792 0.661,-0.801 0.628,-0.801C0.59,-0.801 0.56,-0.791 0.538,-0.771C0.517,-0.752 0.496,-0.729 0.476,-0.702L0.423,-0.702C0.402,-0.729 0.381,-0.753 0.359,-0.772C0.338,-0.791 0.307,-0.801 0.267,-0.801C0.228,-0.801 0.195,-0.787 0.168,-0.76C0.141,-0.732 0.128,-0.699 0.128,-0.658C0.128,-0.636 0.132,-0.614 0.141,-0.592C0.149,-0.57 0.166,-0.543 0.189,-0.513C0.213,-0.483 0.246,-0.447 0.287,-0.406C0.329,-0.365 0.383,-0.315 0.45,-0.255C0.466,-0.269 0.489,-0.29 0.52,-0.318C0.551,-0.345 0.572,-0.365 0.585,-0.377L0.647,-0.316C0.633,-0.302 0.618,-0.289 0.603,-0.276C0.589,-0.263 0.576,-0.252 0.566,-0.243L0.45,-0.139ZM0.747,-0.319L0.747,-0.432L0.634,-0.432L0.634,-0.518L0.747,-0.518L0.747,-0.631L0.833,-0.631L0.833,-0.518L0.946,-0.518L0.946,-0.432L0.833,-0.432L0.833,-0.319L0.747,-0.319Z',
  'topic-chaos':'M0.302,-0.4C0.302,-0.383 0.304,-0.366 0.309,-0.349C0.313,-0.333 0.32,-0.317 0.329,-0.301L0.328,-0.303C0.332,-0.317 0.338,-0.33 0.345,-0.342C0.353,-0.353 0.361,-0.365 0.37,-0.375L0.5,-0.52L0.631,-0.375C0.64,-0.364 0.648,-0.352 0.656,-0.341C0.663,-0.329 0.668,-0.316 0.672,-0.303L0.671,-0.3C0.679,-0.314 0.686,-0.329 0.691,-0.346C0.695,-0.363 0.698,-0.381 0.698,-0.4C0.698,-0.428 0.694,-0.456 0.685,-0.485C0.677,-0.514 0.665,-0.541 0.649,-0.566C0.637,-0.561 0.625,-0.557 0.613,-0.554C0.601,-0.551 0.588,-0.549 0.575,-0.549C0.542,-0.549 0.51,-0.557 0.481,-0.574C0.452,-0.591 0.429,-0.615 0.412,-0.646C0.394,-0.626 0.379,-0.607 0.365,-0.586C0.352,-0.566 0.34,-0.546 0.331,-0.525C0.321,-0.504 0.314,-0.483 0.309,-0.462C0.305,-0.442 0.302,-0.421 0.302,-0.4ZM0.5,-0.34L0.459,-0.292C0.455,-0.286 0.452,-0.281 0.449,-0.275C0.447,-0.269 0.446,-0.263 0.446,-0.256C0.446,-0.241 0.451,-0.228 0.461,-0.218C0.472,-0.207 0.485,-0.202 0.5,-0.202C0.515,-0.202 0.528,-0.207 0.539,-0.218C0.549,-0.228 0.554,-0.241 0.554,-0.256C0.554,-0.263 0.553,-0.269 0.551,-0.275C0.548,-0.281 0.545,-0.287 0.541,-0.292L0.5,-0.34ZM0.521,-0.883L0.521,-0.726C0.521,-0.711 0.526,-0.698 0.536,-0.688C0.547,-0.677 0.56,-0.672 0.575,-0.672C0.584,-0.672 0.592,-0.674 0.599,-0.678C0.607,-0.681 0.613,-0.686 0.618,-0.693L0.645,-0.727C0.698,-0.696 0.74,-0.65 0.772,-0.589C0.805,-0.527 0.821,-0.465 0.821,-0.4C0.821,-0.311 0.79,-0.235 0.727,-0.173C0.665,-0.11 0.589,-0.079 0.5,-0.079C0.411,-0.079 0.335,-0.11 0.273,-0.173C0.21,-0.235 0.179,-0.311 0.179,-0.4C0.179,-0.483 0.209,-0.567 0.268,-0.654C0.328,-0.74 0.412,-0.817 0.521,-0.883Z',
  'topic-oral':'M0.505,-0.305L0.497,-0.305C0.568,-0.305 0.627,-0.318 0.672,-0.344C0.718,-0.37 0.76,-0.409 0.798,-0.459C0.759,-0.447 0.714,-0.435 0.661,-0.422C0.609,-0.41 0.556,-0.404 0.501,-0.404C0.445,-0.404 0.39,-0.41 0.338,-0.422C0.285,-0.434 0.239,-0.446 0.199,-0.459C0.235,-0.411 0.278,-0.374 0.327,-0.346C0.376,-0.319 0.435,-0.305 0.505,-0.305ZM0.505,-0.19C0.395,-0.19 0.295,-0.225 0.205,-0.296C0.115,-0.367 0.051,-0.457 0.015,-0.567L0.222,-0.748C0.239,-0.764 0.258,-0.775 0.28,-0.782C0.302,-0.789 0.325,-0.793 0.348,-0.793C0.365,-0.793 0.382,-0.791 0.398,-0.787C0.415,-0.784 0.43,-0.777 0.445,-0.768L0.501,-0.736L0.556,-0.768C0.571,-0.777 0.586,-0.784 0.602,-0.787C0.618,-0.791 0.635,-0.793 0.652,-0.793C0.675,-0.793 0.698,-0.789 0.72,-0.782C0.742,-0.774 0.761,-0.763 0.778,-0.747L0.986,-0.567C0.95,-0.457 0.887,-0.367 0.797,-0.296C0.707,-0.225 0.607,-0.19 0.497,-0.19L0.505,-0.19ZM0.5,-0.519C0.556,-0.519 0.61,-0.525 0.663,-0.539C0.716,-0.552 0.761,-0.565 0.799,-0.578L0.697,-0.667C0.691,-0.672 0.685,-0.676 0.678,-0.679C0.67,-0.682 0.663,-0.683 0.655,-0.683C0.65,-0.683 0.644,-0.682 0.639,-0.681C0.634,-0.679 0.628,-0.677 0.623,-0.675L0.501,-0.604L0.378,-0.674C0.373,-0.676 0.367,-0.678 0.362,-0.68C0.357,-0.681 0.351,-0.682 0.346,-0.682C0.338,-0.682 0.331,-0.681 0.324,-0.679C0.317,-0.676 0.311,-0.672 0.305,-0.667L0.201,-0.578C0.239,-0.565 0.285,-0.552 0.338,-0.539C0.391,-0.525 0.445,-0.519 0.5,-0.519Z',
  'topic-butt':'M0.518,-0.268L0.175,-0.268C0.141,-0.268 0.112,-0.28 0.088,-0.304C0.064,-0.328 0.052,-0.357 0.052,-0.391L0.052,-0.882L0.159,-0.882L0.159,-0.375L0.518,-0.375L0.518,-0.268ZM0.74,-0.138L0.606,-0.425L0.341,-0.425C0.304,-0.425 0.273,-0.438 0.247,-0.464C0.222,-0.489 0.209,-0.52 0.209,-0.557L0.209,-0.882L0.482,-0.882L0.482,-0.616L0.615,-0.616C0.634,-0.616 0.652,-0.611 0.669,-0.601C0.685,-0.591 0.697,-0.578 0.704,-0.56L0.809,-0.326L0.854,-0.35C0.872,-0.359 0.889,-0.36 0.908,-0.353C0.926,-0.346 0.939,-0.334 0.947,-0.316C0.955,-0.298 0.955,-0.281 0.949,-0.264C0.943,-0.246 0.931,-0.233 0.915,-0.224L0.74,-0.138Z',
  // M-ACC Story---1-of-3-gain-card
  decision:'M0.334,-0.293L0.5,-0.369L0.666,-0.293L0.687,-0.313L0.5,-0.765L0.313,-0.313L0.334,-0.293ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  'void-deadend':'M0.043,-0.146L0.5,-0.908L0.957,-0.146L0.043,-0.146ZM0.189,-0.228L0.811,-0.228L0.5,-0.747L0.189,-0.228ZM0.5,-0.276C0.511,-0.276 0.52,-0.279 0.527,-0.287C0.535,-0.294 0.539,-0.304 0.539,-0.314C0.539,-0.325 0.535,-0.334 0.528,-0.342C0.52,-0.349 0.511,-0.353 0.5,-0.353C0.489,-0.353 0.48,-0.349 0.473,-0.342C0.465,-0.335 0.461,-0.325 0.461,-0.315C0.461,-0.304 0.465,-0.295 0.472,-0.287C0.48,-0.28 0.489,-0.276 0.5,-0.276ZM0.462,-0.4L0.537,-0.4L0.537,-0.597L0.462,-0.597L0.462,-0.4Z',
  // M-ACC Story---Same-Passage-Expansion (Default and Selected).
  'same-passage':'M0.254,-0.042L0.128,-0.042C0.102,-0.042 0.081,-0.049 0.065,-0.065C0.049,-0.081 0.042,-0.102 0.042,-0.128L0.042,-0.254L0.128,-0.254L0.128,-0.128L0.254,-0.128L0.254,-0.042ZM0.747,-0.042L0.747,-0.128L0.872,-0.128L0.872,-0.254L0.959,-0.254L0.959,-0.128C0.959,-0.102 0.951,-0.081 0.935,-0.065C0.919,-0.049 0.899,-0.042 0.872,-0.042L0.747,-0.042ZM0.5,-0.243C0.42,-0.243 0.348,-0.266 0.283,-0.313C0.217,-0.36 0.17,-0.422 0.141,-0.5C0.17,-0.578 0.217,-0.64 0.283,-0.687C0.348,-0.734 0.42,-0.757 0.5,-0.757C0.579,-0.757 0.652,-0.734 0.717,-0.687C0.783,-0.64 0.83,-0.578 0.859,-0.5C0.83,-0.422 0.783,-0.36 0.717,-0.313C0.652,-0.266 0.579,-0.243 0.5,-0.243ZM0.5,-0.327C0.557,-0.327 0.61,-0.342 0.658,-0.373C0.706,-0.404 0.742,-0.446 0.768,-0.5C0.742,-0.554 0.706,-0.596 0.658,-0.627C0.61,-0.658 0.557,-0.673 0.5,-0.673C0.442,-0.673 0.39,-0.658 0.342,-0.627C0.294,-0.596 0.258,-0.554 0.232,-0.5C0.258,-0.446 0.294,-0.404 0.342,-0.373C0.39,-0.342 0.442,-0.327 0.5,-0.327ZM0.5,-0.362C0.538,-0.362 0.571,-0.375 0.598,-0.402C0.626,-0.43 0.639,-0.462 0.639,-0.5C0.639,-0.538 0.626,-0.571 0.598,-0.598C0.571,-0.625 0.538,-0.638 0.5,-0.638C0.461,-0.638 0.429,-0.625 0.403,-0.598C0.376,-0.571 0.363,-0.538 0.363,-0.5C0.363,-0.461 0.376,-0.429 0.403,-0.402C0.43,-0.375 0.462,-0.362 0.5,-0.362ZM0.5,-0.443C0.484,-0.443 0.471,-0.449 0.46,-0.46C0.449,-0.471 0.443,-0.484 0.443,-0.5C0.443,-0.516 0.449,-0.529 0.46,-0.54C0.471,-0.551 0.484,-0.557 0.5,-0.557C0.516,-0.557 0.529,-0.551 0.54,-0.54C0.551,-0.529 0.557,-0.516 0.557,-0.5C0.557,-0.484 0.551,-0.471 0.54,-0.46C0.529,-0.449 0.516,-0.443 0.5,-0.443ZM0.042,-0.747L0.042,-0.872C0.042,-0.899 0.049,-0.919 0.065,-0.935C0.081,-0.951 0.102,-0.959 0.128,-0.959L0.254,-0.959L0.254,-0.872L0.128,-0.872L0.128,-0.747L0.042,-0.747ZM0.872,-0.747L0.872,-0.872L0.747,-0.872L0.747,-0.959L0.872,-0.959C0.899,-0.959 0.919,-0.951 0.935,-0.935C0.951,-0.919 0.959,-0.899 0.959,-0.872L0.959,-0.747L0.872,-0.747Z',
  'void-explore':'M0.253,-0.192L0.192,-0.253L0.635,-0.697L0.396,-0.697L0.396,-0.783L0.783,-0.783L0.783,-0.397L0.696,-0.397L0.696,-0.636L0.253,-0.192Z',
  complete:'M0.446,-0.345L0.698,-0.596L0.638,-0.656L0.446,-0.465L0.361,-0.549L0.301,-0.489L0.446,-0.345ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  none:'M0.356,-0.3L0.5,-0.444L0.644,-0.3L0.7,-0.356L0.556,-0.5L0.7,-0.644L0.644,-0.7L0.5,-0.556L0.356,-0.7L0.3,-0.644L0.444,-0.5L0.3,-0.356L0.356,-0.3ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  // The M-ACC New stories share one contour, including Instinct, Harmony and Balance.
  unread:'M0.5,-0.374C0.511,-0.374 0.521,-0.378 0.529,-0.386C0.537,-0.394 0.541,-0.404 0.541,-0.416C0.541,-0.427 0.537,-0.437 0.529,-0.445C0.522,-0.453 0.512,-0.457 0.5,-0.457C0.489,-0.457 0.479,-0.453 0.471,-0.445C0.463,-0.438 0.459,-0.428 0.459,-0.416C0.459,-0.405 0.463,-0.395 0.471,-0.387C0.478,-0.379 0.488,-0.374 0.5,-0.374ZM0.461,-0.498L0.539,-0.498L0.539,-0.775L0.461,-0.775L0.461,-0.498ZM0.092,-0.092L0.092,-0.822C0.092,-0.846 0.1,-0.866 0.117,-0.883C0.134,-0.9 0.154,-0.908 0.178,-0.908L0.822,-0.908C0.846,-0.908 0.866,-0.9 0.883,-0.883C0.9,-0.866 0.908,-0.846 0.908,-0.822L0.908,-0.328C0.908,-0.304 0.9,-0.284 0.883,-0.267C0.866,-0.25 0.846,-0.242 0.822,-0.242L0.242,-0.242L0.092,-0.092ZM0.21,-0.328L0.822,-0.328L0.822,-0.822L0.178,-0.822L0.178,-0.295L0.21,-0.328ZM0.178,-0.328L0.178,-0.822L0.178,-0.328Z',
  dialogue:'M0.25,-0.4L0.6,-0.4L0.6,-0.475L0.25,-0.475L0.25,-0.4ZM0.25,-0.537L0.75,-0.537L0.75,-0.613L0.25,-0.613L0.25,-0.537ZM0.25,-0.675L0.75,-0.675L0.75,-0.75L0.25,-0.75L0.25,-0.675ZM0.092,-0.092L0.092,-0.822C0.092,-0.846 0.1,-0.866 0.117,-0.883C0.134,-0.9 0.154,-0.908 0.178,-0.908L0.822,-0.908C0.846,-0.908 0.866,-0.9 0.883,-0.883C0.9,-0.866 0.908,-0.846 0.908,-0.822L0.908,-0.328C0.908,-0.304 0.9,-0.284 0.883,-0.267C0.866,-0.25 0.846,-0.242 0.822,-0.242L0.242,-0.242L0.092,-0.092ZM0.21,-0.328L0.822,-0.328L0.822,-0.822L0.178,-0.822L0.178,-0.295L0.21,-0.328ZM0.178,-0.328L0.178,-0.822L0.178,-0.328Z',
  embark:'M0.528,-0.142L0.422,-0.427L0.137,-0.533L0.137,-0.581L0.863,-0.868L0.576,-0.142L0.528,-0.142ZM0.554,-0.32L0.709,-0.714L0.316,-0.558L0.489,-0.493L0.554,-0.32Z',
  explore:'M0.796,-0.141L0.546,-0.391C0.525,-0.377 0.502,-0.365 0.478,-0.357C0.453,-0.348 0.426,-0.344 0.398,-0.344C0.327,-0.344 0.267,-0.369 0.217,-0.419C0.167,-0.469 0.142,-0.529 0.142,-0.6C0.142,-0.671 0.167,-0.731 0.217,-0.781C0.267,-0.831 0.327,-0.856 0.398,-0.856C0.469,-0.856 0.529,-0.831 0.579,-0.781C0.629,-0.731 0.654,-0.671 0.654,-0.6C0.654,-0.572 0.65,-0.545 0.641,-0.52C0.633,-0.496 0.621,-0.473 0.607,-0.453L0.858,-0.202L0.796,-0.141ZM0.398,-0.431C0.445,-0.431 0.485,-0.447 0.518,-0.48C0.551,-0.513 0.567,-0.553 0.567,-0.6C0.567,-0.647 0.551,-0.687 0.518,-0.72C0.485,-0.753 0.445,-0.769 0.398,-0.769C0.351,-0.769 0.311,-0.753 0.278,-0.72C0.245,-0.687 0.229,-0.647 0.229,-0.6C0.229,-0.553 0.245,-0.513 0.278,-0.48C0.311,-0.447 0.351,-0.431 0.398,-0.431Z',
  scan:'M0.278,-0.092C0.255,-0.092 0.234,-0.1 0.217,-0.117C0.2,-0.134 0.192,-0.154 0.192,-0.178L0.192,-0.294L0.278,-0.294L0.278,-0.178L0.722,-0.178L0.722,-0.294L0.808,-0.294L0.808,-0.178C0.808,-0.154 0.8,-0.134 0.783,-0.117C0.766,-0.1 0.745,-0.092 0.722,-0.092L0.278,-0.092ZM0.192,-0.531L0.192,-0.822C0.192,-0.846 0.2,-0.866 0.217,-0.883C0.234,-0.9 0.255,-0.908 0.278,-0.908L0.603,-0.908L0.808,-0.703L0.808,-0.531L0.722,-0.531L0.722,-0.647L0.547,-0.647L0.547,-0.822L0.278,-0.822L0.278,-0.531L0.192,-0.531ZM0.094,-0.369L0.094,-0.456L0.906,-0.456L0.906,-0.369L0.094,-0.369Z',
  alignment:'M0.3,-0.167L0.092,-0.374L0.3,-0.582L0.361,-0.521L0.257,-0.418L0.551,-0.418L0.551,-0.331L0.257,-0.331L0.361,-0.228L0.3,-0.167ZM0.7,-0.418L0.639,-0.479L0.743,-0.582L0.449,-0.582L0.449,-0.669L0.743,-0.669L0.639,-0.772L0.7,-0.833L0.908,-0.626L0.7,-0.418Z',
  upgrade:'M0.247,-0.504L0.233,-0.563C0.224,-0.567 0.215,-0.571 0.207,-0.575C0.199,-0.58 0.192,-0.585 0.185,-0.591L0.125,-0.573L0.089,-0.637L0.134,-0.679C0.132,-0.688 0.132,-0.698 0.131,-0.708C0.131,-0.717 0.132,-0.727 0.134,-0.736L0.089,-0.776L0.125,-0.84L0.184,-0.823C0.191,-0.83 0.199,-0.835 0.207,-0.84C0.215,-0.845 0.224,-0.849 0.233,-0.852L0.247,-0.911L0.32,-0.911L0.334,-0.852C0.343,-0.849 0.352,-0.845 0.361,-0.84C0.369,-0.835 0.377,-0.83 0.384,-0.823L0.443,-0.84L0.478,-0.776L0.435,-0.737C0.437,-0.727 0.438,-0.717 0.438,-0.708C0.438,-0.698 0.437,-0.688 0.435,-0.678L0.479,-0.636L0.443,-0.573L0.383,-0.591C0.376,-0.585 0.368,-0.579 0.36,-0.575C0.352,-0.57 0.343,-0.567 0.334,-0.563L0.32,-0.504L0.247,-0.504ZM0.284,-0.634C0.305,-0.634 0.322,-0.642 0.336,-0.656C0.351,-0.67 0.358,-0.687 0.358,-0.708C0.358,-0.728 0.351,-0.745 0.336,-0.759C0.322,-0.774 0.305,-0.781 0.284,-0.781C0.264,-0.781 0.247,-0.774 0.233,-0.759C0.218,-0.745 0.211,-0.728 0.211,-0.708C0.211,-0.687 0.218,-0.67 0.233,-0.656C0.247,-0.642 0.264,-0.634 0.284,-0.634ZM0.647,-0.092L0.63,-0.166C0.617,-0.171 0.605,-0.176 0.593,-0.183C0.581,-0.189 0.57,-0.197 0.559,-0.207L0.487,-0.183L0.446,-0.256L0.5,-0.307C0.496,-0.321 0.495,-0.335 0.495,-0.349C0.495,-0.363 0.496,-0.377 0.5,-0.39L0.446,-0.44L0.487,-0.513L0.558,-0.491C0.568,-0.5 0.58,-0.509 0.592,-0.516C0.604,-0.523 0.617,-0.529 0.63,-0.533L0.647,-0.606L0.73,-0.606L0.748,-0.533C0.761,-0.529 0.774,-0.523 0.787,-0.516C0.799,-0.51 0.81,-0.501 0.82,-0.491L0.891,-0.513L0.933,-0.44L0.88,-0.391C0.883,-0.377 0.885,-0.363 0.885,-0.349C0.885,-0.335 0.883,-0.321 0.88,-0.306L0.933,-0.256L0.891,-0.183L0.82,-0.207C0.81,-0.197 0.799,-0.189 0.786,-0.182C0.774,-0.175 0.761,-0.17 0.748,-0.165L0.73,-0.092L0.647,-0.092ZM0.689,-0.252C0.716,-0.252 0.739,-0.262 0.758,-0.281C0.777,-0.299 0.786,-0.322 0.786,-0.349C0.786,-0.376 0.777,-0.399 0.758,-0.418C0.739,-0.437 0.716,-0.446 0.689,-0.446C0.663,-0.446 0.64,-0.437 0.621,-0.418C0.602,-0.399 0.592,-0.376 0.592,-0.349C0.592,-0.322 0.602,-0.299 0.621,-0.281C0.64,-0.262 0.663,-0.252 0.689,-0.252Z'
 });
 function element(tag,name,text){var el=document.createElement(tag);el.className='MOONSHINE-'+name;el.dataset.msComponent=tag==='article'?'card':tag==='section'?'panel':/grid|prose|description/.test(name)?'scroll':/symbol/.test(name)?'symbol':'display';if(text!=null)el.textContent=text;return el;}
 function rich(el,html){el.setAttribute('translate','yes');el.innerHTML=html||'';el.querySelectorAll('script,style,iframe,object').forEach(function(n){n.remove();});el.querySelectorAll('*').forEach(function(n){Array.from(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||a.name==='id'||a.name==='href'&&/^javascript:/i.test(a.value))n.removeAttribute(a.name);if(a.name==='style')n.setAttribute('style',LUNAR.api.moonshine.fonts.styles(a.value));if(a.name==='class'){n.dataset.msRichClass=a.value;n.removeAttribute('class');}});});return el;}
 function symbol(text,name){var cell=element('span','actions-symbol'),glyph=element('span','actions-glyph',text+'\uFE0E');cell.append(glyph);cell.dataset.glyph=text;cell.setAttribute('aria-hidden','true');cell.setAttribute('translate','no');if(name)cell.title=name;return cell;}
 var symbolContext=null,symbolFontRevision=0;
 LUNAR.api.moonshine.fonts.subscribe(function(value){if(['emoji','symbol'].includes(value.role))symbolFontRevision++;});
 function fitSymbols(root){
  if(!symbolContext)symbolContext=document.createElement('canvas').getContext('2d');var context=symbolContext,changed=[],writes=[];
  // Read each cell box once. Cached fits survive ordinary balance/selection
  // updates; reset all changed glyphs before measuring any computed font.
  var cells=Array.from(root.querySelectorAll('.MOONSHINE-actions-symbol'));if(root.matches&&root.matches('.MOONSHINE-actions-symbol'))cells.unshift(root);
  cells.forEach(function(cell){var glyph=cell.firstElementChild,w=cell.clientWidth,h=cell.clientHeight;if(!glyph||!w||!h)return;var key=[w,h,innerWidth,symbolFontRevision,glyph.textContent].join('|');if(glyph._moonshineSymbolFit!==key)changed.push({glyph:glyph,w:w,h:h,key:key});});
  changed.forEach(function(item){item.glyph.style.transform='';item.glyph.style.fontSize='';});
  // Canvas has no CSS custom-property resolution. Use the resolved logical
  // family actually painting this glyph, including its registered fallbacks.
  changed.forEach(function(item){var glyph=item.glyph,s=getComputedStyle(glyph),base=parseFloat(s.fontSize),family=s.fontFamily;context.font='400 '+base+'px '+family;var m=context.measureText(glyph.textContent),size=base*Math.min(1,item.w*.84/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),item.h*.84/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));context.font='400 '+size+'px '+family;m=context.measureText(glyph.textContent);var x=(m.width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent-m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)/2;writes.push(function(){glyph.style.fontSize=size+'px';if(Number.isFinite(x)&&Number.isFinite(y))glyph.style.transform='translate('+x+'px,'+y+'px)';glyph._moonshineSymbolFit=item.key;});});
  writes.forEach(function(write){write();});
 }
 function button(label,name){var complex=/^(action-summary|action-full|upgrade-offer|mod-summary)$/.test(name),skin={};
  if(name==='upgrade-confirm')skin={style:'solid',tone:'Logic',color:'#f4d975'};
  if(name==='upgrade-store-confirm'||name==='upgrade-store-close')skin={style:name==='upgrade-store-confirm'?'solid':'translucent',size:'regular',appearance:'panel'};
  if(name==='lab-notice-confirm')skin={style:'solid'};
  if(name==='scan-freeze'||name==='scan-return')skin={style:'outline',tone:'scan',color:'#e9c500'};
  if(name==='mod-status')skin.tone='status';
  if(/launcher/.test(name))skin={shape:'round',size:'xlarge',style:'translucent'};
  var el=C.create('button',{label:label,button:complex?false:skin});el.classList.add('MOONSHINE-'+name);return el;}
 function icon(offer){return (window.MOONSHINE_UPGRADE_SYMBOLS||{})[offer.id]||offer.icon||'📀';}
 function actionKind(item){
  if(item.spent)return 'spent';
  if(item.deadEnd)return 'void-deadend';
  if(item.affiliation==='void')return 'void-explore';
  if(item.storyScan)return 'story-scan';
  if(item.unread)return 'unread';
  if(item.affiliationPair)return 'dialogue';
  if(item.category==='dialogue'&&/^Meditate\s+Shift a card\b/i.test(item.label))return 'alignment';
  if(item.category==='upgrade'&&item.groupKind==='rest')return 'rest';
  return item.category;
 }
 var gradientId=0;
 function actionIcon(kind,pair,expanded){
  if(kind==='story-scan')kind='scan';
  if(kind==='scene-version')return MOONSHINE_SYMBOLS.outlined('catalog_scene');
  if(kind==='ending-version')return MOONSHINE_SYMBOLS.outlined('movie');
  var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.classList.add('MOONSHINE-action-icon');svg.setAttribute('viewBox','0 -1 1 1');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  path.setAttribute('d',actionGlyphs[kind]||actionGlyphs.dialogue);
  path.setAttribute('fill','currentColor');
  if(pair){
   // Lavender paints across the whole caption. The leading glyph samples
   // its left edge, then the middle when it moves above the expanded text.
   var gradient=document.createElementNS(ns,'linearGradient');
   gradient.id='MOONSHINE-action-gradient-'+(++gradientId);
   gradient.setAttribute('gradientUnits','userSpaceOnUse');
   gradient.setAttribute('x1',expanded?'-12.25':'0.091536');
   gradient.setAttribute('x2',expanded?'13.35702':'11.589102');
   ['0','1'].forEach(function(offset){
    var stop=document.createElementNS(ns,'stop');
    stop.setAttribute('offset',offset);gradient.append(stop);
   });
   svg.append(gradient);path.setAttribute('fill','url(#'+gradient.id+') currentColor');
  }
  svg.append(path);return svg;
 }
 function storyPair(item,kind){return kind==='dialogue'&&!item.disabled&&item.affiliationPair||'';}
 function completion(){
  var glyph=actionIcon('complete');glyph.classList.add('MOONSHINE-action-completion');return glyph;
 }
 function patchComplete(row,item){
  var check=row.toggle.querySelector('.MOONSHINE-action-completion');
  var complete=item.complete&&!item.spent;
  if(!check&&complete){check=completion();row.toggle.append(check);}
  if(check)check.toggleAttribute('hidden',!complete);
  if(item.complete||row.source&&row.source.complete)row.toggle.setAttribute('aria-label',item.label+(item.complete?' — Complete':''));
 }
 function availability(row,item){
  var blocked=!!item.disabled,inspect=blocked&&!row.compact&&item.activation!=='direct'&&(item.blockedReason||item.requirement||item.costs&&item.costs.length);
  var disabled=blocked&&!inspect;
  row.card.toggleAttribute('data-ms-action-blocked',blocked);
  if(row.toggle.disabled!==disabled)row.toggle.disabled=disabled;
  if(row.full){
   if(row.full.disabled!==disabled)row.full.disabled=disabled;
   if(inspect)row.full.setAttribute('aria-disabled','true');else row.full.removeAttribute('aria-disabled');
  }
 }
 var statistics={
  data:['Data','save_data'],grace:['Grace','profile_grace'],chaos:['Chaos','profile_chaos'],
  health:['HP','save_hp'],love:['LOVE','profile_affinity'],mouth:['Mouth','save_mouth'],
  butt:['Rear','save_feet'],feet:['Feet','save_butt'],pussy:['Blossom','save_blossom']
 };
 function requirement(row,item){
  var needs=item.requirements||(item.requirement?[item.requirement]:[]),costs=item.costs||[];
  var reason=item.disabled&&item.blockedReason;
  if(!needs.length&&!costs.length&&!reason&&!row.terms)return;
  var control=row.full||row.toggle,aria=[item.label];
  row.card.toggleAttribute('data-ms-love-requirement',needs.some(function(n){return n.kind==='love';}));
  var key=JSON.stringify([needs.map(function(n){return n.kind;}),costs.map(function(n){return n.kind;}),reason||null]);
  if(row.terms!==key){
   control.querySelectorAll('.MOONSHINE-action-terms').forEach(function(group){group.remove();});
   row.terms=key;
  }
  function section(title,list,charge){
   if(!list.length)return;
   aria.push(title);
   var cls=charge?'action-cost':'action-requirement';
   var group=control.querySelector('.MOONSHINE-'+cls+'-group');
   if(!group){
    group=element('span','action-terms');group.classList.add('MOONSHINE-'+cls+'-group');
    group.append(element('strong','action-terms-title',title));control.append(group);
   }
   list.forEach(function(data,i){
    var stat=statistics[data.kind],line=group.children[i+1];
    if(!line){
     line=element('span',cls);line.setAttribute('translate','no');line.dataset.stat=data.kind;
     line.append(MOONSHINE_SYMBOLS.outlined(stat[1]),element('span',cls+'-value'));
     group.append(line);
    }
    if(!charge)line.dataset.met=String(data.met);
    var value=line.lastElementChild,masked=!charge&&data.hidden;
    var text=charge?String(data.amount):data.current+'/'+(masked?'???':data.required);
    if(value.textContent!==text){
     if(masked)value.replaceChildren(data.current+'/',element('span','action-requirement-mask','???'));
     else value.textContent=text;
    }
    aria.push(stat[0]+' '+text);
   });
  }
  section('Requirement',needs,false);section('Cost',costs,true);
  if(reason){
   if(!control.querySelector('.MOONSHINE-action-reason')){
    var note=element('span','action-terms',reason);
    note.classList.add('MOONSHINE-action-reason');control.append(note);
   }
   aria.push(reason);
  }
  row.toggle.setAttribute('aria-label',aria.join(' — '));control.setAttribute('aria-label',aria.join(' — '));
 }
 function fullText(label,item){
  rich(label,item.html||'');
  if(!label.textContent.trim())label.textContent=item.label;
  if(item.hoverTip)label.append(element('span','action-tip',item.hoverTip));
  return label;
 }
 function row(item){
  var card=element('article','action-card');card.dataset.actionId=item.id;card.dataset.category=item.category;if(item.activation)card.dataset.activation=item.activation;if(item.affiliation)card.dataset.affiliation=item.affiliation;
  var kind=actionKind(item),compact=item.activation!=='direct'&&['scan','alignment','upgrade'].includes(kind);
  var pair=storyPair(item,kind);
  card.dataset.msActionKind=kind;
  if(pair)card.dataset.msActionPair=pair;
  card.toggleAttribute('data-ms-dead-end',!!item.deadEnd);
  if(compact)card.setAttribute('data-ms-action-compact','');
  var toggle=button(null,'action-summary'),label=element('span','action-label',item.summary==null?item.label:item.summary);
  toggle.append(actionIcon(kind==='rest'?'upgrade':kind,pair),label);
  if(item.activation==='direct'){card.dataset.activation='direct';rich(label,item.html||'');if(!label.textContent.trim())label.textContent=item.label;toggle.disabled=!!item.disabled;toggle.setAttribute('aria-label',item.label);card.append(toggle);var direct={card:card,toggle:toggle,detail:null,full:null,source:item};requirement(direct,item);return direct;}
  toggle.setAttribute(compact?'aria-pressed':'aria-expanded','false');toggle.setAttribute('aria-label',item.label);
  var detail=element('div','action-detail'),full=null;detail.inert=true;
  if(!compact&&item.category!=='upgrade'){
   full=button(null,'action-full');var fullLabel=fullText(element('span','action-full-label'),item);
   full.append(actionIcon(kind,pair,true),fullLabel);detail.append(full);
  }
  card.append(toggle,detail);var result={card:card,toggle:toggle,detail:detail,full:full,source:item,compact:compact};
  availability(result,item);requirement(result,item);patchComplete(result,item);return result;
 }
 function upgradeArt(offer){
  var art=offer.id==='NONE'?actionIcon('none'):MOONSHINE_WORKSPACE.window.STG_MOBILE_UPGRADES.cardSymbol(offer.id);
  art.classList.add('MOONSHINE-upgrade-art');return art;
 }
 function offerCard(offer){
  if(offer.thumbnail){var card=MOONSHINE_CARD_THUMBNAIL.create(offer.thumbnail);card.classList.add('MOONSHINE-rest-offer');card.dataset.offerId=offer.id;var requirement=element('span','rest-requirement',offer.requirement.currency.toUpperCase()+' '+offer.requirement.required);card.append(requirement);card._sourceOffer=offer;return card;}
  var card=MOONSHINE_CARD_THUMBNAIL.upgrade(offer,upgradeArt(offer));
  card.classList.add('MOONSHINE-upgrade-offer');card.dataset.offerId=offer.id;
  if(offer.purchased){
   card.dataset.purchased='true';
   card.querySelector('.MOONSHINE-card-thumbnail-upgrade-badge').replaceChildren(actionIcon('complete'));
   card.setAttribute('aria-label',offer.title+' — Purchased');
  }
  if(offer.id==='NONE')card.setAttribute('aria-label','NONE — skip purchase');
  card._sourceOffer=offer;return card;
 }
 function updateRow(row,item){
  var old=row.source||{};
  if(item.activation==='direct'){if(old.html!==item.html||old.label!==item.label){var direct=row.toggle.querySelector('.MOONSHINE-action-label');rich(direct,item.html||'');if(!direct.textContent.trim())direct.textContent=item.label;}}
  else if((old.summary==null?old.label:old.summary)!==(item.summary==null?item.label:item.summary))row.toggle.querySelector('.MOONSHINE-action-label').textContent=item.summary==null?item.label:item.summary;
  if(old.label!==item.label)row.toggle.setAttribute('aria-label',item.label);
  var kind=actionKind(item),pair=storyPair(item,kind);
  if(row.card.dataset.msActionKind!==kind||(row.card.dataset.msActionPair||'')!==pair){
   row.card.dataset.msActionKind=kind;
   if(pair)row.card.dataset.msActionPair=pair;else delete row.card.dataset.msActionPair;
   row.toggle.firstElementChild.replaceWith(actionIcon(kind==='rest'?'upgrade':kind,pair));
   if(row.full)row.full.firstElementChild.replaceWith(actionIcon(kind,pair,true));
  }
  if(old.deadEnd!==item.deadEnd)row.card.toggleAttribute('data-ms-dead-end',!!item.deadEnd);
  if(old.affiliation!==item.affiliation){if(item.affiliation)row.card.dataset.affiliation=item.affiliation;else delete row.card.dataset.affiliation;}
  if(row.full&&(old.html!==item.html||old.label!==item.label||old.hoverTip!==item.hoverTip))fullText(row.full.querySelector('.MOONSHINE-action-full-label'),item);
  availability(row,item);
  requirement(row,item);patchComplete(row,item);row.source=item;
 }
 function updateOffer(card,offer,selected){
  var old=card._sourceOffer||{};
  if(old.title!==offer.title)card.setAttribute('aria-label',offer.id==='NONE'?'NONE — skip purchase':offer.title);
  var value=String(!!selected);if(card.dataset.selected!==value){card.dataset.selected=value;card.setAttribute('aria-pressed',value);}
  value=String(offer.affordable!==false);if(card.dataset.affordable!==value)card.dataset.affordable=value;
  card._sourceOffer=offer;
 }
 function preview(offer){
  var scrim=element('div','upgrade-preview'),card=element('article','upgrade-preview-card');scrim.setAttribute('role','dialog');scrim.setAttribute('aria-modal','true');scrim.setAttribute('aria-label',offer.title);scrim.tabIndex=-1;
  card.dataset.affordable=String(offer.affordable!==false);
  var head=element('header','upgrade-preview-head');head.append(MOONSHINE_SYMBOLS.outlined('build_circle'));
  var art=element('div','upgrade-preview-art');art.append(upgradeArt(offer));
  var description=element('div','upgrade-preview-description');description.append(rich(element('div','upgrade-preview-copy'),offer.description),rich(element('em','upgrade-preview-flavor'),offer.flavor));
  card.append(head,art,element('h2','upgrade-preview-title',offer.title),description);scrim.append(card);return scrim;
 }
 // 020 tab labels follow 010 A02. Animate only the measured active label
 // widths, preserving icon size and natural translated text widths.
 function topics(panel,list,items){
  var nav=panel.querySelector('.MOONSHINE-action-topics');
  if(!items.length){if(nav)nav.remove();return;}
  if(!nav){
   nav=element('div','action-topics');
   nav.setAttribute('role','tablist');nav.setAttribute('aria-labelledby','MOONSHINE-actions-title');
   list.id='MOONSHINE-action-page';list.setAttribute('role','tabpanel');
   panel.insertBefore(nav,list);
  }
  function frame(label){
   var s=getComputedStyle(label);
   return {width:s.width,marginInlineStart:s.marginInlineStart,opacity:s.opacity,textOverflow:'clip'};
  }
  var active=nav.querySelector('[aria-selected=true]'),next=items.find(function(i){return i.current;});
  var animate=active&&next&&active.dataset.topic!==next.topic&&active.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  var labels=animate?Array.from(nav.children,function(b){return b.lastChild;}):[];
  var start=labels.map(frame);
  labels.forEach(function(el){el.getAnimations().forEach(function(anim){anim.cancel();});});
  items.forEach(function(item,index){
   var button=nav.children[index];
   if(!button||button.dataset.topic!==item.topic){
    var fresh=element('button','action-topic');fresh.type='button';fresh.dataset.intent='topic';
    fresh.id='MOONSHINE-topic-'+item.topic;fresh.dataset.topic=item.topic;
    fresh.setAttribute('role','tab');fresh.setAttribute('aria-controls',list.id);
    fresh.append(actionIcon('topic-'+item.topic),element('span','action-topic-label',item.label));
    if(button)button.replaceWith(fresh);else nav.append(fresh);
    button=fresh;
   }
   button.dataset.command=item.id;button.disabled=item.disabled;
   button.setAttribute('aria-selected',String(item.current));button.tabIndex=item.current?0:-1;
   if(item.current)list.setAttribute('aria-labelledby',button.id);
  });
  while(nav.children.length>items.length)nav.lastChild.remove();
  if(animate){
   var end=labels.map(frame);
   LUNAR.api.moonshine.timing.ui(function(){
    labels.forEach(function(el,i){
     if(start[i].width!==end[i].width||start[i].opacity!==end[i].opacity)
      el.animate([start[i],end[i]],{duration:200,easing:'ease'});
    });
   });
  }
 }
 window.MOONSHINE_ACTION_COMPONENTS={topics:topics,element:element,rich:rich,symbol:symbol,fitSymbols:fitSymbols,button:button,row:row,updateRow:updateRow,offer:offerCard,updateOffer:updateOffer,preview:preview,completion:completion,actionIcon:actionIcon,upgradeIcon:icon,upgradeArt:upgradeArt};
})();
