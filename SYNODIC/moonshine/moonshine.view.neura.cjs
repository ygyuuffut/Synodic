/* 037 · Station selection and draft only. LUNAR owns admission, balances and payment. */
(function(){
 'use strict';
 var api=LUNAR.api.moonshine,log=api.logger.scope('MOONSHINE.neura'),view=null;
 // Lavender grace5–7, chaos6–7 and logic5–8, followed by the 037 control outlines.
 var paths={
  fallback:'M0.458,-0.203L0.458,-0.476L0.228,-0.609L0.228,-0.336L0.458,-0.203ZM0.542,-0.203L0.772,-0.335L0.772,-0.608L0.542,-0.476L0.542,-0.203ZM0.5,-0.549L0.737,-0.685L0.499,-0.822L0.263,-0.685L0.5,-0.549ZM0.185,-0.261C0.171,-0.268 0.161,-0.279 0.153,-0.292C0.145,-0.305 0.142,-0.319 0.142,-0.335L0.142,-0.665C0.142,-0.681 0.145,-0.695 0.153,-0.708C0.161,-0.721 0.171,-0.732 0.185,-0.739L0.456,-0.896C0.469,-0.904 0.484,-0.908 0.5,-0.908C0.516,-0.908 0.531,-0.904 0.544,-0.896L0.815,-0.739C0.829,-0.732 0.839,-0.721 0.847,-0.708C0.855,-0.695 0.858,-0.681 0.858,-0.665L0.858,-0.335C0.858,-0.319 0.855,-0.305 0.847,-0.292C0.839,-0.279 0.829,-0.268 0.815,-0.261L0.543,-0.103C0.53,-0.095 0.515,-0.091 0.5,-0.091C0.485,-0.091 0.47,-0.095 0.457,-0.103L0.185,-0.261Z',
  gracefulGifts:'M0.167,-0.092L0.167,-0.533L0.092,-0.533L0.092,-0.781L0.287,-0.781C0.284,-0.788 0.282,-0.796 0.28,-0.804C0.278,-0.813 0.278,-0.821 0.278,-0.83C0.278,-0.866 0.29,-0.896 0.315,-0.921C0.34,-0.946 0.37,-0.958 0.406,-0.958C0.424,-0.958 0.441,-0.955 0.457,-0.948C0.473,-0.94 0.487,-0.93 0.5,-0.917C0.512,-0.93 0.526,-0.94 0.542,-0.948C0.559,-0.955 0.576,-0.958 0.594,-0.958C0.63,-0.958 0.66,-0.946 0.685,-0.921C0.71,-0.896 0.722,-0.866 0.722,-0.83C0.722,-0.822 0.721,-0.814 0.719,-0.805C0.717,-0.797 0.714,-0.789 0.713,-0.781L0.908,-0.781L0.908,-0.533L0.833,-0.533L0.833,-0.092L0.167,-0.092ZM0.594,-0.88C0.58,-0.88 0.568,-0.875 0.559,-0.866C0.549,-0.856 0.544,-0.844 0.544,-0.83C0.544,-0.816 0.549,-0.805 0.558,-0.795C0.568,-0.785 0.58,-0.781 0.594,-0.781C0.608,-0.781 0.62,-0.785 0.63,-0.795C0.639,-0.805 0.644,-0.816 0.644,-0.83C0.644,-0.844 0.639,-0.856 0.629,-0.866C0.62,-0.875 0.608,-0.88 0.594,-0.88ZM0.356,-0.83C0.356,-0.816 0.361,-0.805 0.371,-0.795C0.381,-0.785 0.392,-0.781 0.406,-0.781C0.42,-0.781 0.432,-0.785 0.442,-0.795C0.451,-0.805 0.456,-0.816 0.456,-0.83C0.456,-0.844 0.451,-0.856 0.442,-0.866C0.432,-0.875 0.42,-0.88 0.406,-0.88C0.392,-0.88 0.38,-0.875 0.371,-0.866C0.361,-0.856 0.356,-0.844 0.356,-0.83ZM0.178,-0.694L0.178,-0.62L0.459,-0.62L0.459,-0.694L0.178,-0.694ZM0.459,-0.178L0.459,-0.533L0.253,-0.533L0.253,-0.178L0.459,-0.178ZM0.541,-0.178L0.747,-0.178L0.747,-0.533L0.541,-0.533L0.541,-0.178ZM0.822,-0.62L0.822,-0.694L0.541,-0.694L0.541,-0.62L0.822,-0.62Z',
  gammaCore:'M0.5,-0.326L0.326,-0.5L0.5,-0.674L0.674,-0.5L0.5,-0.326ZM0.56,-0.119C0.552,-0.11 0.542,-0.104 0.532,-0.1C0.522,-0.096 0.511,-0.094 0.5,-0.094C0.489,-0.094 0.478,-0.096 0.468,-0.1C0.457,-0.104 0.448,-0.11 0.439,-0.119L0.119,-0.439C0.11,-0.448 0.104,-0.458 0.1,-0.468C0.096,-0.478 0.094,-0.489 0.094,-0.5C0.094,-0.511 0.096,-0.522 0.1,-0.532C0.105,-0.542 0.111,-0.552 0.119,-0.561L0.439,-0.881C0.448,-0.89 0.458,-0.896 0.468,-0.9C0.478,-0.904 0.489,-0.906 0.5,-0.906C0.511,-0.906 0.522,-0.904 0.533,-0.9C0.543,-0.896 0.553,-0.89 0.561,-0.881L0.881,-0.561C0.89,-0.552 0.896,-0.542 0.9,-0.532C0.904,-0.522 0.906,-0.511 0.906,-0.5C0.906,-0.489 0.904,-0.478 0.9,-0.468C0.896,-0.458 0.89,-0.448 0.881,-0.439L0.56,-0.119ZM0.5,-0.215L0.785,-0.5L0.5,-0.785L0.215,-0.5L0.5,-0.215Z',
  chaoticChoices:'M0.192,-0.457L0.192,-0.543L0.482,-0.543L0.661,-0.722L0.547,-0.722L0.547,-0.809L0.808,-0.809L0.808,-0.547L0.722,-0.547L0.722,-0.661L0.518,-0.457L0.192,-0.457ZM0.547,-0.192L0.547,-0.278L0.66,-0.278L0.553,-0.386L0.614,-0.447L0.722,-0.34L0.722,-0.453L0.808,-0.453L0.808,-0.192L0.547,-0.192Z',
  deltaCore:'M0.042,-0.192L0.5,-0.958L0.958,-0.192L0.042,-0.192ZM0.19,-0.276L0.811,-0.276L0.5,-0.795L0.19,-0.276ZM0.458,-0.321L0.542,-0.321L0.542,-0.403L0.624,-0.403L0.624,-0.487L0.542,-0.487L0.542,-0.57L0.458,-0.57L0.458,-0.487L0.376,-0.487L0.376,-0.403L0.458,-0.403L0.458,-0.321Z',
  energetic:'M0.5,-0.278C0.562,-0.278 0.614,-0.299 0.657,-0.342C0.7,-0.385 0.722,-0.438 0.722,-0.499L0.722,-0.722L0.499,-0.722C0.438,-0.722 0.386,-0.701 0.343,-0.657C0.299,-0.614 0.278,-0.562 0.278,-0.5C0.278,-0.438 0.299,-0.386 0.343,-0.343C0.386,-0.299 0.438,-0.278 0.5,-0.278ZM0.455,-0.328L0.624,-0.487C0.632,-0.494 0.634,-0.503 0.631,-0.512C0.628,-0.521 0.621,-0.526 0.611,-0.527L0.482,-0.534L0.57,-0.648C0.573,-0.651 0.575,-0.655 0.574,-0.66C0.573,-0.664 0.571,-0.668 0.568,-0.67C0.564,-0.674 0.56,-0.676 0.556,-0.676C0.552,-0.677 0.548,-0.675 0.545,-0.672L0.375,-0.513C0.367,-0.506 0.366,-0.498 0.369,-0.488C0.373,-0.479 0.38,-0.474 0.39,-0.473L0.518,-0.465L0.43,-0.352C0.427,-0.348 0.426,-0.345 0.426,-0.341C0.426,-0.337 0.428,-0.333 0.432,-0.329C0.435,-0.326 0.439,-0.324 0.443,-0.323C0.448,-0.323 0.452,-0.324 0.455,-0.328ZM0.5,-0.192C0.465,-0.192 0.431,-0.197 0.4,-0.208C0.369,-0.218 0.34,-0.233 0.314,-0.253L0.265,-0.204C0.261,-0.201 0.256,-0.197 0.251,-0.195C0.246,-0.193 0.24,-0.192 0.235,-0.192C0.223,-0.192 0.213,-0.196 0.204,-0.204C0.196,-0.213 0.192,-0.223 0.192,-0.235C0.192,-0.241 0.193,-0.246 0.195,-0.252C0.197,-0.257 0.201,-0.262 0.205,-0.266L0.253,-0.314C0.233,-0.34 0.218,-0.369 0.208,-0.4C0.197,-0.431 0.192,-0.465 0.192,-0.5C0.192,-0.586 0.222,-0.658 0.282,-0.718C0.342,-0.778 0.415,-0.808 0.5,-0.808L0.808,-0.808L0.808,-0.5C0.808,-0.415 0.778,-0.342 0.718,-0.282C0.658,-0.222 0.586,-0.192 0.5,-0.192Z',
  alignRealign:'M0.3,-0.167L0.092,-0.374L0.3,-0.582L0.361,-0.521L0.257,-0.418L0.551,-0.418L0.551,-0.331L0.257,-0.331L0.361,-0.228L0.3,-0.167ZM0.7,-0.418L0.639,-0.479L0.743,-0.582L0.449,-0.582L0.449,-0.669L0.743,-0.669L0.639,-0.772L0.7,-0.833L0.908,-0.626L0.7,-0.418Z',
  dataDevourer:'M0.499,-0.142C0.399,-0.142 0.315,-0.157 0.245,-0.188C0.176,-0.218 0.142,-0.256 0.142,-0.3L0.142,-0.7C0.142,-0.744 0.176,-0.781 0.246,-0.812C0.316,-0.843 0.4,-0.858 0.499,-0.858C0.599,-0.858 0.683,-0.843 0.753,-0.812C0.823,-0.781 0.858,-0.744 0.858,-0.7L0.858,-0.3C0.858,-0.256 0.824,-0.218 0.754,-0.188C0.684,-0.157 0.599,-0.142 0.499,-0.142ZM0.5,-0.625C0.56,-0.625 0.617,-0.633 0.672,-0.648C0.727,-0.662 0.761,-0.68 0.774,-0.7C0.761,-0.719 0.727,-0.737 0.671,-0.752C0.616,-0.767 0.559,-0.774 0.5,-0.774C0.441,-0.774 0.383,-0.767 0.328,-0.752C0.272,-0.737 0.238,-0.719 0.226,-0.7C0.238,-0.68 0.271,-0.662 0.326,-0.648C0.381,-0.633 0.439,-0.625 0.5,-0.625ZM0.5,-0.426C0.529,-0.426 0.556,-0.427 0.582,-0.431C0.609,-0.434 0.633,-0.438 0.656,-0.444C0.68,-0.449 0.701,-0.457 0.721,-0.466C0.741,-0.474 0.759,-0.485 0.774,-0.496L0.774,-0.599C0.757,-0.589 0.739,-0.581 0.718,-0.574C0.698,-0.567 0.676,-0.561 0.653,-0.556C0.629,-0.552 0.605,-0.548 0.579,-0.546C0.553,-0.543 0.527,-0.542 0.499,-0.542C0.472,-0.542 0.446,-0.543 0.42,-0.546C0.394,-0.548 0.37,-0.552 0.347,-0.557C0.323,-0.561 0.302,-0.567 0.281,-0.574C0.26,-0.582 0.242,-0.59 0.226,-0.599L0.226,-0.496C0.241,-0.485 0.259,-0.475 0.278,-0.466C0.298,-0.457 0.319,-0.449 0.343,-0.444C0.366,-0.438 0.391,-0.434 0.417,-0.431C0.444,-0.427 0.471,-0.426 0.5,-0.426ZM0.5,-0.226C0.53,-0.226 0.56,-0.228 0.591,-0.232C0.622,-0.236 0.65,-0.242 0.676,-0.249C0.702,-0.257 0.724,-0.265 0.742,-0.274C0.76,-0.283 0.771,-0.293 0.774,-0.302L0.774,-0.4C0.757,-0.39 0.739,-0.382 0.718,-0.375C0.698,-0.367 0.676,-0.361 0.653,-0.357C0.629,-0.352 0.604,-0.348 0.579,-0.346C0.553,-0.343 0.527,-0.342 0.499,-0.342C0.472,-0.342 0.446,-0.343 0.42,-0.346C0.394,-0.348 0.37,-0.352 0.346,-0.357C0.323,-0.362 0.301,-0.368 0.281,-0.375C0.26,-0.383 0.242,-0.391 0.226,-0.4L0.226,-0.3C0.229,-0.291 0.24,-0.282 0.259,-0.273C0.277,-0.264 0.299,-0.256 0.324,-0.249C0.35,-0.242 0.379,-0.237 0.41,-0.232C0.44,-0.228 0.471,-0.226 0.5,-0.226Z',
  digitalAscension:'M0.854,-0.254L0.736,-0.373L0.797,-0.434L0.915,-0.316L0.854,-0.254ZM0.716,-0.7L0.655,-0.76L0.773,-0.879L0.834,-0.817L0.716,-0.7ZM0.284,-0.7L0.166,-0.818L0.227,-0.88L0.345,-0.761L0.284,-0.7ZM0.146,-0.254L0.085,-0.316L0.203,-0.433L0.265,-0.373L0.146,-0.254ZM0.379,-0.322L0.5,-0.394L0.622,-0.322L0.59,-0.458L0.695,-0.548L0.556,-0.561L0.5,-0.69L0.444,-0.56L0.305,-0.548L0.411,-0.458L0.379,-0.322ZM0.248,-0.143L0.315,-0.426L0.092,-0.617L0.385,-0.642L0.5,-0.91L0.615,-0.641L0.908,-0.617L0.685,-0.426L0.752,-0.143L0.5,-0.293L0.248,-0.143Z',
  badge:'M0.313,-0.192C0.303,-0.192 0.294,-0.194 0.285,-0.199C0.276,-0.204 0.269,-0.211 0.265,-0.22L0.194,-0.347L0.25,-0.347L0.29,-0.269L0.373,-0.269L0.373,-0.294L0.305,-0.294L0.266,-0.372L0.18,-0.372L0.123,-0.472C0.12,-0.476 0.118,-0.481 0.117,-0.485C0.116,-0.49 0.115,-0.495 0.115,-0.5C0.115,-0.503 0.118,-0.512 0.123,-0.528L0.18,-0.628L0.268,-0.628L0.307,-0.706L0.375,-0.706L0.375,-0.731L0.293,-0.731L0.253,-0.653L0.194,-0.653L0.265,-0.78C0.269,-0.789 0.276,-0.796 0.285,-0.801C0.294,-0.806 0.303,-0.808 0.313,-0.808L0.383,-0.808C0.399,-0.808 0.412,-0.803 0.423,-0.792C0.433,-0.782 0.439,-0.768 0.439,-0.753L0.439,-0.603L0.39,-0.603L0.352,-0.578L0.439,-0.578L0.439,-0.447L0.346,-0.447L0.308,-0.524L0.225,-0.524L0.198,-0.499L0.293,-0.499L0.331,-0.422L0.439,-0.422L0.439,-0.247C0.439,-0.232 0.433,-0.218 0.423,-0.208C0.412,-0.197 0.399,-0.192 0.383,-0.192L0.313,-0.192ZM0.595,-0.192C0.572,-0.192 0.553,-0.199 0.538,-0.215C0.522,-0.231 0.514,-0.25 0.514,-0.272C0.514,-0.286 0.518,-0.3 0.524,-0.312C0.531,-0.324 0.54,-0.333 0.552,-0.34L0.552,-0.66C0.54,-0.667 0.531,-0.676 0.524,-0.688C0.518,-0.7 0.514,-0.714 0.514,-0.728C0.514,-0.75 0.522,-0.769 0.538,-0.785C0.554,-0.801 0.573,-0.808 0.595,-0.808C0.618,-0.808 0.637,-0.801 0.652,-0.785C0.668,-0.769 0.676,-0.75 0.676,-0.728C0.676,-0.714 0.672,-0.7 0.666,-0.688C0.659,-0.676 0.65,-0.667 0.638,-0.66L0.638,-0.581L0.707,-0.622C0.708,-0.644 0.716,-0.663 0.732,-0.678C0.747,-0.693 0.766,-0.7 0.788,-0.7C0.81,-0.7 0.829,-0.692 0.845,-0.676C0.861,-0.661 0.868,-0.642 0.868,-0.619C0.868,-0.597 0.861,-0.578 0.845,-0.562C0.829,-0.547 0.81,-0.539 0.788,-0.539C0.781,-0.539 0.775,-0.539 0.769,-0.541C0.763,-0.542 0.757,-0.544 0.751,-0.547L0.673,-0.501L0.762,-0.429C0.766,-0.43 0.77,-0.431 0.774,-0.432C0.779,-0.433 0.783,-0.434 0.788,-0.434C0.81,-0.434 0.829,-0.426 0.845,-0.41C0.861,-0.394 0.868,-0.375 0.868,-0.353C0.868,-0.33 0.861,-0.311 0.845,-0.296C0.829,-0.28 0.81,-0.272 0.788,-0.272C0.764,-0.272 0.744,-0.281 0.728,-0.299C0.712,-0.317 0.705,-0.338 0.708,-0.362L0.638,-0.417L0.638,-0.34C0.649,-0.333 0.658,-0.324 0.665,-0.312C0.671,-0.3 0.675,-0.287 0.675,-0.272C0.675,-0.25 0.667,-0.231 0.651,-0.215C0.636,-0.199 0.617,-0.192 0.595,-0.192Z',
  expand:'M0.5,-0.339L0.242,-0.597L0.303,-0.658L0.5,-0.461L0.697,-0.658L0.758,-0.597L0.5,-0.339Z',
  increase:'M0.461,-0.298L0.539,-0.298L0.539,-0.461L0.702,-0.461L0.702,-0.539L0.539,-0.539L0.539,-0.702L0.461,-0.702L0.461,-0.539L0.298,-0.539L0.298,-0.461L0.461,-0.461L0.461,-0.298ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  decrease:'M0.3,-0.457L0.7,-0.457L0.7,-0.543L0.3,-0.543L0.3,-0.457ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  chaos:'M0.222,-0.092C0.2,-0.092 0.181,-0.099 0.165,-0.115C0.149,-0.131 0.142,-0.15 0.142,-0.172L0.142,-0.341C0.142,-0.364 0.149,-0.383 0.165,-0.398C0.181,-0.414 0.2,-0.422 0.222,-0.422L0.778,-0.422C0.8,-0.422 0.819,-0.414 0.835,-0.398C0.851,-0.383 0.858,-0.364 0.858,-0.341L0.858,-0.172C0.858,-0.15 0.851,-0.131 0.835,-0.115C0.819,-0.099 0.8,-0.092 0.778,-0.092L0.222,-0.092ZM0.228,-0.178L0.772,-0.178L0.772,-0.336L0.228,-0.336L0.228,-0.178ZM0.294,-0.472L0.066,-0.602L0.314,-0.643L0.247,-0.886L0.453,-0.741L0.577,-0.96L0.618,-0.712L0.861,-0.779L0.715,-0.573L0.893,-0.472L0.728,-0.472L0.596,-0.547L0.662,-0.638L0.554,-0.609L0.535,-0.72L0.478,-0.622L0.387,-0.687L0.416,-0.579L0.305,-0.56L0.459,-0.472L0.294,-0.472Z',
  logic:'M0.178,-0.192C0.152,-0.192 0.132,-0.2 0.116,-0.217C0.1,-0.234 0.092,-0.254 0.092,-0.278L0.092,-0.722C0.092,-0.746 0.1,-0.767 0.116,-0.783C0.132,-0.8 0.152,-0.808 0.178,-0.808L0.396,-0.808L0.5,-0.705L0.823,-0.705C0.848,-0.705 0.868,-0.696 0.884,-0.68C0.9,-0.663 0.908,-0.642 0.91,-0.618L0.465,-0.618L0.361,-0.722L0.178,-0.722L0.178,-0.277L0.258,-0.543L0.982,-0.543L0.896,-0.26C0.888,-0.238 0.878,-0.221 0.866,-0.209C0.855,-0.197 0.837,-0.192 0.813,-0.192L0.178,-0.192ZM0.269,-0.278L0.81,-0.278L0.865,-0.457L0.322,-0.457L0.269,-0.278ZM0.269,-0.278L0.322,-0.457L0.269,-0.278ZM0.178,-0.618L0.178,-0.722L0.178,-0.618Z',
  grace:'M0.458,-0.146L0.458,-0.454L0.449,-0.454C0.409,-0.455 0.371,-0.463 0.335,-0.478C0.299,-0.493 0.266,-0.515 0.238,-0.542C0.208,-0.571 0.185,-0.605 0.169,-0.643C0.153,-0.681 0.145,-0.721 0.145,-0.762L0.145,-0.855L0.237,-0.855C0.277,-0.855 0.316,-0.847 0.353,-0.832C0.389,-0.817 0.422,-0.795 0.451,-0.767C0.47,-0.748 0.487,-0.728 0.5,-0.705C0.514,-0.681 0.524,-0.657 0.531,-0.632C0.53,-0.631 0.527,-0.627 0.526,-0.626C0.553,-0.664 0.588,-0.692 0.63,-0.712C0.672,-0.732 0.717,-0.742 0.763,-0.742L0.855,-0.742L0.855,-0.65C0.855,-0.609 0.848,-0.569 0.832,-0.531C0.816,-0.492 0.793,-0.459 0.762,-0.43C0.735,-0.406 0.704,-0.387 0.67,-0.373C0.636,-0.36 0.601,-0.353 0.564,-0.352L0.542,-0.352L0.542,-0.146L0.458,-0.146ZM0.458,-0.542C0.458,-0.571 0.453,-0.6 0.442,-0.63C0.432,-0.659 0.416,-0.685 0.394,-0.707C0.372,-0.728 0.347,-0.744 0.318,-0.754C0.289,-0.765 0.26,-0.77 0.229,-0.771C0.229,-0.74 0.235,-0.71 0.245,-0.681C0.256,-0.652 0.272,-0.627 0.293,-0.606C0.315,-0.584 0.34,-0.569 0.369,-0.558C0.398,-0.548 0.427,-0.542 0.458,-0.542ZM0.542,-0.429C0.572,-0.429 0.601,-0.434 0.63,-0.445C0.66,-0.455 0.685,-0.471 0.707,-0.493C0.729,-0.515 0.744,-0.54 0.755,-0.569C0.765,-0.598 0.771,-0.627 0.771,-0.658C0.74,-0.658 0.711,-0.652 0.682,-0.642C0.653,-0.631 0.628,-0.616 0.606,-0.594C0.585,-0.573 0.569,-0.548 0.559,-0.518C0.548,-0.489 0.543,-0.46 0.542,-0.429Z'
 };
 function icon(key){
  var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 -1 1 1');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','currentColor');
  path.setAttribute('d',Object.hasOwn(paths,key)?paths[key]:paths.fallback);svg.append(path);return svg;
 }
 function node(tag,name,text){
  var el=document.createElement(tag);
  el.className='MOONSHINE-neura-'+name;
  if(tag==='button')el.type='button';
  if(text!=null)copy(el,text);
  return el;
 }
 // Leave a translated caption intact across unrelated refreshes.
 function copy(el,text){
  if(el._neuraText!==text){el.textContent=text;el._neuraText=text;}
 }
 function pill(label,style){
  return MOONSHINE_COMPONENTS.create('button',{label:label,button:{size:'regular',style:style,appearance:'panel'}});
 }
 function geometry(){
  if(!view)return;
  var v=api.display.viewport(),style=view.root.style;
  style.zoom=String(1/v.scale);style.width=v.width+'px';style.height=v.height+'px';style.top=v.offsetTop+'px';
 }
 function destroy(){
  if(!view)return;
  var old=view;view=null;
  old.root.remove();api.timing.release('neura');
  if(old.opener&&old.opener.isConnected)old.opener.focus({preventScroll:true});
  log.info('NEURA_DISMISS',{id:old.id});
 }
 function escape(){
  var v=view;
  if(!v)return false;
  if(!v.busy){
   v.busy=true;log.info('NEURA_CLOSE_PRESS',{id:v.id});
   if(api.neura.close(v.id)){if(view===v)destroy();}
   else {v.busy=false;refresh();}
  }
  return true;
 }
 function keydown(event){
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();escape();return;}
  if(event.key!=='Tab')return;
  var focusable=Array.from(view.root.querySelectorAll('button:enabled,input:enabled,[tabindex="0"]')).filter(function(el){
   return !el.closest('[inert]')&&el.getClientRects().length;
  });
  var i=focusable.indexOf(document.activeElement);
  event.preventDefault();
  focusable[(i+(event.shiftKey?-1:1)+focusable.length)%focusable.length].focus();
 }
 function draft(v,value){
  if(!v.card){v.input.value='';return;}
  var input=v.input,item=v.card.item,maximum=Math.max(0,item.cost-item.paid);
  var amount=Math.max(0,Math.min(maximum,Math.trunc(Number(value)||0)));
  input.max=String(maximum);
  if(value!==''&&input.value!==String(amount))input.value=String(amount);
  var fixed=item.state==='owned'||item.state==='locked'||!maximum;
  input.disabled=fixed;
  v.plus.disabled=fixed||amount>=maximum;
  v.minus.disabled=fixed||(input.value!==''&&!amount);
  v.pay.disabled=v.busy||!amount||item.state!=='open'||amount>v.group.tree.balance||api.assets.locked();
 }
 function submit(v){
  if(v!==view||v.busy||!v.card||v.pay.disabled)return;
  var amount=Number(v.input.value),talent=v.card.item.id;
  // Move focus before disabling the button. Otherwise Escape can reach
  // the paused desktop overlay after the browser blurs Contribute.
  v.card.el.focus({preventScroll:true});
  v.busy=true;v.pay.disabled=true;
  log.info('NEURA_CONTRIBUTE_PRESS',{id:v.id,talent:talent,amount:amount});
  try{
   if(api.neura.contribute(v.id,talent,amount))v.input.value='';
  }finally{v.busy=false;if(view===v)refresh();}
 }
 function detail(v){
  if(!v.card){
   copy(v.desc,'Select a talent.');copy(v.deposit,'Deposit');
   copy(v.paid,'');copy(v.cost,'');
   v.input.placeholder='Amount';v.input.setAttribute('aria-label','Amount');
   v.input.removeAttribute('max');
   v.input.disabled=v.minus.disabled=v.plus.disabled=v.pay.disabled=true;
   return;
  }
  var item=v.card.item,currency=v.group.tree.currency;
  copy(v.desc,item.desc);copy(v.paid,item.paid);copy(v.cost,item.cost);
  copy(v.deposit,currency==='DATA'?'Deposit Data':'Deposit '+currency);
  var status=item.state==='locked'?'Locked':item.state==='owned'?'Owned':'';
  v.input.placeholder=status||(currency==='DATA'?'Data Amount Input':currency+' Amount');
  v.input.setAttribute('aria-label',currency+' amount');
  draft(v,v.input.value);
 }
 // A single station-wide selection. A folded tray never retains a card or draft.
 function select(v,group,card){
  if(v.card)v.card.el.setAttribute('aria-pressed','false');
  v.group=group;v.card=card;
  if(card)card.el.setAttribute('aria-pressed','true');
  v.input.value='';v.desc.scrollTop=0;
  detail(v);
 }
 function choose(v,group,card){
  if(v!==view||group.panel.inert||v.card===card)return;
  select(v,group,card);
  card.el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
  log.info('NEURA_SELECT',{id:v.id,talent:card.item.id});
 }
 function expand(v,target){
  // Only switching branches clears a selection. The active tray cannot fold on its own.
  if(!target||!target.panel.inert)return;
  if(v.card)select(v,null,null);
  // Animate a single grid so even an interrupted switch keeps one tray's height.
  var rows=[];
  v.groups.forEach(function(group){
   var expanded=group===target;
   group.toggle.setAttribute('aria-expanded',String(expanded));
   group.panel.inert=!expanded;
   rows.push('auto',expanded?'var(--ms-neura-height)':'0px');
  });
  v.body.style.setProperty('--ms-neura-rows',rows.join(' '));
  if(v===view)log.info('NEURA_TRAY',{id:v.id,tree:target.tree.id,expanded:true});
 }
 function installDeselect(v){
  var start=null;
  function blank(el){
   if(el===v.root)return v.root;
   if(!v.root.contains(el)||el.closest('[data-talent]'))return null;
   return el.closest('.MOONSHINE-neura-tray:not([inert])');
  }
  // Chrome can redirect a tap in a narrow gap to a nearby card or toggle.
  // Hit-test the original touch point and intercept only a completed blank tap.
  v.root.addEventListener('pointerdown',function(e){
   var hit=e.pointerType==='touch'?document.elementFromPoint(e.clientX,e.clientY):e.target;
   var area=e.isPrimary&&blank(hit);
   start=area&&{area:area,x:e.clientX,y:e.clientY};
  });
  v.root.addEventListener('pointermove',function(e){
   if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)start=null;
  },{passive:true});
  v.root.addEventListener('pointercancel',function(){start=null;});
  v.root.addEventListener('click',function(e){
   var area=e.detail?start&&start.area:blank(e.target);start=null;
   if(view!==v||!area)return;
   e.preventDefault();e.stopPropagation();
   if(!v.card){
    if(!v.root.contains(document.activeElement))v.root.querySelector('[data-intent=close]').focus({preventScroll:true});
    return;
   }
   log.info('NEURA_DESELECT',{id:v.id,talent:v.card.item.id});
   v.group.toggle.focus({preventScroll:true});
   select(v,null,null);
  },true);
 }
 function makeGroup(v,tree,index){
  var toggle=node('button','toggle'),label=node('span','label'),name=node('span','name',tree.name),tag=node('span','tag');
  var panel=node('div','tray'),rail=node('div','rail'),track=node('div','track');
  var group={toggle:toggle,panel:panel,tag:tag,tree:tree};
  panel.id='MOONSHINE-neura-tray-'+index;
  toggle.dataset.tree=panel.dataset.tree=tree.id;
  toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');panel.inert=true;
  label.append(name,tag);toggle.append(label,icon('expand'));rail.append(track);panel.append(rail);
  toggle.addEventListener('click',function(){if(view===v)expand(v,group);});
  v.body.append(toggle,panel);
  group.cards=tree.items.map(function(item){
   var el=MOONSHINE_CARD_THUMBNAIL.upgrade({id:item.id,title:item.name},icon(item.id));
   var progress=node('span','progress'),card={el:el,progress:progress,item:item};
   el.dataset.talent=item.id;el.setAttribute('aria-pressed','false');progress.translate=false;
   el.querySelector('.MOONSHINE-card-thumbnail-upgrade-badge').replaceChildren(icon('badge'));
   el.querySelector('.MOONSHINE-card-thumbnail-rail').append(progress);
   el.addEventListener('click',function(){choose(v,group,card);});track.append(el);
   return card;
  });
  return group;
 }
 function update(v,next){
  v.groups.forEach(function(group,i){
   var tree=group.tree=next.trees[i],balance=v.balances[tree.id];
   if(balance)copy(balance,tree.id==='logic'?next.data:tree.balance);
   copy(group.tag,' - '+tree.tag+' ('+tree.paid+'/'+tree.cost+')');
   group.cards.forEach(function(card,j){
    var item=card.item=tree.items[j],fraction=item.paid+'/'+item.cost;
    card.el.dataset.state=item.state;copy(card.progress,fraction);
    card.el.setAttribute('aria-label',item.name+', '+fraction+', '+item.state);
   });
  });
  detail(v);
 }
 function structure(model){
  return JSON.stringify([model.title,model.trees.map(function(tree){
   return [tree.id,tree.name,tree.items.map(function(item){return [item.id,item.name];})];
  })]);
 }
 function refresh(){
  var next=api.mode()==='mobile'?api.neura.read():null;
  if(!next){destroy();return;}
  var key=structure(next);
  if(view&&view.id===next.id&&view.key===key){update(view,next);geometry();return;}
  destroy();
  var root=node('div','overlay'),panel=node('section','panel'),header=node('header','header'),wallet=node('span','wallet');
  var title=node('h2','title',next.title),footer=node('footer','footer'),close=pill('Close','solid');
  var info=node('div','info'),description=node('div','description'),controls=node('div','controls');
  var fraction=node('div','fraction'),steps=node('div','steps'),input=node('input','amount');
  var v={root:root,key:key,id:next.id,opener:document.activeElement,body:node('div','body'),balances:{},
   desc:node('div','desc'),deposit:node('strong','deposit'),paid:node('span','paid'),cost:node('span','cost'),
   minus:node('button','step'),plus:node('button','step'),input:input,pay:pill('Contribute','translucent')};
  root.id='MOONSHINE-neura';root.setAttribute('data-MOONSHINE-owned','');root.translate=true;
  title.id='MOONSHINE-neura-title';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby',title.id);wallet.translate=false;
  wallet.setAttribute('aria-live','polite');
  // 037 Title-bar fixes the display order independently of the open tray.
  ['chaos','logic','grace'].forEach(function(id){
   var tree=next.trees.find(function(entry){return entry.id===id;});
   if(!tree)return;
   var counter=node('span','currency'),balance=node('span','balance');
   counter.dataset.currency=id;counter.title=tree.currency;
   counter.setAttribute('role','group');counter.setAttribute('aria-label',tree.currency);
   counter.append(icon(id),balance);wallet.append(counter);v.balances[id]=balance;
  });
  header.append(title,wallet);
  v.groups=next.trees.map(function(tree,i){return makeGroup(v,tree,i);});
  v.desc.setAttribute('aria-live','polite');v.desc.tabIndex=0;
  description.append(node('strong','heading','Talent Description'),v.desc);
  fraction.translate=false;fraction.append(v.paid,v.cost);
  input.type='number';input.min='0';input.step='1';input.inputMode='numeric';input.autocomplete='off';
  input.addEventListener('input',function(){draft(v,input.value);});
  function installStep(button,key,direction){
   button.setAttribute('aria-label',key+' amount');button.append(icon(key));
   button.addEventListener('click',function(){
    if(view!==v||!v.card)return;
    draft(v,input.value===''?0:Number(input.value)+direction);
    log.debug('NEURA_STEP',{id:v.id,amount:Number(input.value)});
   });
  }
  installStep(v.minus,'decrease',-1);installStep(v.plus,'increase',1);
  steps.append(v.minus,input,v.plus);v.pay.dataset.intent='contribute';close.dataset.intent='close';
  controls.append(v.deposit,fraction,steps,v.pay);info.append(description,controls);v.body.append(info);
  footer.append(close);panel.append(header,v.body,footer);root.append(panel);
  v.pay.addEventListener('click',function(){submit(v);});
  close.addEventListener('click',function(){if(view===v)escape();});
  root.addEventListener('keydown',keydown);
  installDeselect(v);
  update(v,next);
  expand(v,v.groups.find(function(group){return group.tree.id==='chaos';})||v.groups[0]);
  view=v;
  document.body.append(root);if(root.showPopover){root.popover='manual';root.showPopover();}
  api.timing.acquire('neura');geometry();close.focus({preventScroll:true});api.fonts.load('ui');
  log.info('NEURA_OPEN',{id:v.id,trees:v.groups.length});
 }
 window.MOONSHINE_NEURA=Object.freeze({refresh:refresh,destroy:destroy,geometry:geometry,active:function(){return !!view;},escape:escape});
})();
