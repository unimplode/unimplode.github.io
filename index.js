// --- DOM Elements

var VIEWER = document.getElementById("viewer");
var PANEL = document.getElementById("panel");
var TAG_BOX = document.getElementById("tag-box");
var PROJECT_BACK = document.getElementById("project-back");
var PROJECTS = document.getElementById("projects");
var PROJECT_FRAME = document.getElementById("project-page");
var PROJECT_FRAME_TITLE = document.getElementById("project-title-wrapper");
var PROJECT_FRAME_TITLE_TEXT = document.getElementById("project-title-text")
var PROJECT_POPOUT_ICON = document.getElementById("project-popout");
var PROJECT_FRAME_CONTENT = document.getElementById("project-content");

// --- Data ---

var TAG_ITEMS = []; // Array of object references to {tagName, label element, input-checkbox element, custom-checkbox element }
var BASE_COLOURS = []; // Colours defined in main.css. Script will change the value of css : --base-colour depending on the page. 
var PAGES;
var isMobile = false;

// --- Resources ---

// var POPOUT_ICON = "<svg class = width=\"21px\" height=\"21px\" viewBox=\"0 0 21 21\" xmlns=\"http://www.w3.org/2000/svg\"><g fill=\"none\" fill-rule=\"evenodd\" stroke-linecap=\"round\" stroke-linejoin=\"round\" transform=\"translate(3 3)\"><path d=\"m15.5.5v5h-5\" transform=\"matrix(1 0 0 -1 0 6)\"/><path d=\"m12-.95v9.9\" transform=\"matrix(.70710678 .70710678 -.70710678 .70710678 6.343146 -7.313708)\"/><path d=\"m7.5.5h-5c-1.1045695 0-2 .8954305-2 2v10c0 1.1045695.8954305 2 2 2h11c1.1045695 0 2-.8954305 2-2v-4\"/></g></svg>";


class Page {
    // id: dom element id
    // disp: default display style ("grid", "block" , etc)
    constructor(id, disp) {
        this.name = id;
        this.element = document.getElementById(id);
        this.displayDefault = disp;
    }
    hide() {
        this.element.style.display = "none";
    }
    show() {
        this.element.style.display = this.displayDefault;

        // Show or hide the tag checkboxes:
        TAG_BOX.style.display = this.name == "projects" ? "flex" : "none";
    }
}

class PageGroup {
    constructor() {
        this.pages = [];
        console.log("Page Group created");
    }
    add(p) {
        this.pages.push(p);
    }
    show(id) {
        console.log("Show page:" + id);
        var len = this.pages.length;
        for (var i = 0; i < len; i++) {
            var p = this.pages[i];
            if (p.name == id) {
                p.show();
                setBaseColor(i);
            } else p.hide();
        }
        touchProject("");
        clearProjectPage();
    }
}

function showPage(id) {
    PAGES.show(id);
    VIEWER.scrollTop = 0;
}

function setBaseColor(n) {
    document.documentElement.style
        .setProperty('--base-color', BASE_COLOURS[n]);
}

function getBaseColors() {
    colors = [];
    for (var i = 1; i <= 4; i++) {
        colors.push(getComputedStyle(document.documentElement)
            .getPropertyValue('--color' + i.toString()));
    }
    return colors;
}

function initialize() {

    console.log("David Seitz - Portfolio");

    // device detection
    isMobile = isMobileDevice();

    console.log(isMobile ? "Mobile" : "Non-Mobile");

    BASE_COLOURS = getBaseColors();
    // var panelScrim = document.getElementById('panelScrim');

    for (var pid in PROJECT_DATA) {
        if (!PROJECT_DATA.hasOwnProperty(pid)) continue;
        PROJECT_DATA[pid].a = document.getElementById(pid);
    };

    TAG_ITEMS = getTagItems();

    var grid = document.getElementById("project-grid");

    PAGES = new PageGroup();
    PAGES.add(new Page("projects", "block"));
    PAGES.add(new Page("cv", "block"));
    PAGES.add(new Page("bio", "block"));

    var q = getQueryVariable("page");
    if (!q) q = "projects";
    PAGES.show(q);
}

function togglePanel(e) {
    e.preventDefault();
    PANEL.classList.toggle('open');
    if (isMobile) touchProject("");
}

//Returns string array of selected tags
function getTagSelection() {

    var selection = [];

    // Gather names of checked boxes:
    for (var t = 0; t < TAG_ITEMS.length; t++) {
        if (TAG_ITEMS[t].checkbox.checked) selection.push(TAG_ITEMS[t].id);
    }

    if (selection.length > 0) {
        var distinctTags = updateProjectDisplay(selection);
        filterTags(distinctTags);
    } else {
        //  resetViewer();
        resetSelection();
    }
}

function filterTags(tags) {
    console.log("Filter Tags");
    for (var t = 0; t < TAG_ITEMS.length; t++) {
        if (tags.indexOf(TAG_ITEMS[t].id) === -1) {
            TAG_ITEMS[t].checkbox.disabled = true;
            TAG_ITEMS[t].label.classList.add("disabled");
        } else {
            TAG_ITEMS[t].checkbox.disabled = false;
            TAG_ITEMS[t].label.classList.remove("disabled");
        }
    }
}

function resetSelection() {
    console.log("Reset Tags");
    for (var t = 0; t < TAG_ITEMS.length; t++) {
        TAG_ITEMS[t].checkbox.disabled = false;
        TAG_ITEMS[t].checkbox.checked = false;
        TAG_ITEMS[t].label.classList.remove("disabled");
    }
    resetViewer();
}

function resetViewer() {

    for (var pid in PROJECT_DATA) {
        if (!PROJECT_DATA.hasOwnProperty(pid)) continue;
        PROJECT_DATA[pid].a.classList.remove("hidden");
        // PROJECT_DATA[i].a.hidden = false;
    }
}

// Hides filtered project items. Returns array of distinct tags of remaining items
function updateProjectDisplay(tags) {

    var possibleTags = [];
    for (var pid in PROJECT_DATA) {

        if (!PROJECT_DATA.hasOwnProperty(pid)) continue;

        var hide = false;

        for (var t = 0; t < tags.length; t++) {
            // if any tag from the selction is not in the project's tag list...
            if (PROJECT_DATA[pid].tags.indexOf(tags[t]) == -1) {
                hide = true;
                break;
            }
        }

        if (hide) {
            PROJECT_DATA[pid].a.classList.add("hidden");
        } else {
            PROJECT_DATA[pid].a.classList.remove("hidden");
            possibleTags = possibleTags.concat(PROJECT_DATA[pid].tags);
        }
    }

    // reduce all possible tags to unique tags.
    var distinct = possibleTags.filter(function(value, index, self) {
        return self.indexOf(value) === index;
    });

    return distinct;
}

function clearTouch() {
    // sets all the projects untouched
    for (prj in PROJECT_DATA) {
        if (!PROJECT_DATA.hasOwnProperty(prj)) continue;
        proj = PROJECT_DATA[prj];
        proj["touched"] = false;
        document.getElementById(proj["id"]).classList.remove("touched");
    }
}

function touchProject(project_id) {
    clearTouch();
    if (project_id != "") {
        PROJECT_DATA[project_id]["touched"] = true;
        document.getElementById(project_id).classList.add("touched");
    }
}

function projectClicked(project_id) {
    // on mobile require 2 clicks to open lightbox
    if (isMobile) {
        if (PROJECT_DATA[project_id]["touched"] == true) {
            touchProject("");
            loadProjectPage(project_id);
        } else {
            touchProject(project_id);
        }
    } else {
        loadProjectPage(project_id);
    }
}


// TODO rename this
function loadProjectPage(project_id) {
    PROJECTS.style.display = "none";
    PROJECT_BACK.style.display = "flex";

    showProjectPage(project_id);
}

// function closeProjectPage()
// {
//     // clearProjectPage();
//     PAGES.show("projects");
// }

function clearProjectPage() {
    console.log("Clear project page");
    PROJECT_FRAME.style.display = "none";
    PROJECT_FRAME_TITLE_TEXT.innerHTML = "";
    PROJECT_FRAME_CONTENT.innerHTML = "";
    // must null the html or else videos keep playing after navigating away
}

function showProjectPage(project_id) {
    TAG_BOX.style.display = "none";
    var PD = PROJECT_DATA[project_id];
    console.log("PROJECT PAGE: " + PD['title']);
    PROJECT_FRAME_TITLE_TEXT.innerHTML = PD['title'];
    PROJECT_FRAME_CONTENT.innerHTML = PD['html'];
    PROJECT_FRAME.style.display = "block";


    if (PROJECT_DATA[project_id].hasOwnProperty("url")) {
        // PROJECT_POPOUT_ICON.style.display = "flex";
        PROJECT_FRAME_TITLE.setAttribute("href", PD['url']);
        PROJECT_FRAME_TITLE.classList.remove("no-link");
        PROJECT_FRAME_TITLE.classList.add("external-link");


    } else {
        // PROJECT_POPOUT_ICON.style.display = "none";
        PROJECT_FRAME_TITLE.setAttribute("href", "");
        PROJECT_FRAME_TITLE.classList.add("no-link");
        PROJECT_FRAME_TITLE.classList.remove("external-link");

    }
}


////////////////////// INIT FUNCTIONS //////////////////////////

function imgError(img) {
    console.log("no image found");
    img.onerror = "";
    img.src = "..\/images\/error.png";
}

//Initializes tag selector elements and returns object array 
function getTagItems() {
    var list = [];
    var tagListDiv = document.getElementById("tag-list");
    var tagLabels = tagListDiv.getElementsByTagName("label");

    for (var j = 0; j < tagLabels.length; j++) {
        list.push({
            id: tagLabels[j].innerText,
            label: tagLabels[j],
            checkbox: tagLabels[j].getElementsByTagName("input")[0],
            customCheckbox: tagLabels[j].getElementsByTagName("span")[0]
        });
    }
    return list;
}

function getQueryVariable(variable) {
    var query = window.location.search.substring(1);
    var vars = query.split("&");
    for (var i = 0; i < vars.length; i++) {
        var pair = vars[i].split("=");
        if (pair[0] == variable) {
            return pair[1];
        }
    }
    return (false);
}

function isMobileDevice() {
    if (
        /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|ipad|iris|kindle|Android|Silk|lge |maemo|midp|mmp|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows (ce|phone)|xda|xiino/i
        .test(navigator.userAgent) ||
        /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i
        .test(navigator.userAgent.substr(0, 4))) {
        return true;
    } else {
        return false;
    }
}

initialize();