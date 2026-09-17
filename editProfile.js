/* =========================================
   DUDEMAKER EDIT PROFILE JAVASCRIPT
========================================= */


/* =========================================
   ELEMENTS
========================================= */

const profileUpload =
    document.getElementById("profileUpload");

const coverUpload =
    document.getElementById("coverUpload");

const profileImage =
    document.getElementById("profileImage");

const coverImage =
    document.getElementById("coverImage");

const previewProfile =
    document.getElementById("previewProfile");

const previewCover =
    document.getElementById("previewCover");


const nameInput =
    document.getElementById("nameInput");

const ageInput =
    document.getElementById("ageInput");

const genderInput =
    document.getElementById("genderInput");

const educationInput =
    document.getElementById("educationInput");

const locationInput =
    document.getElementById("locationInput");

const aboutInput =
    document.getElementById("aboutInput");


const previewName =
    document.getElementById("previewName");

const previewAge =
    document.getElementById("previewAge");

const previewGender =
    document.getElementById("previewGender");

const previewEducation =
    document.getElementById("previewEducation");

const previewLocation =
    document.getElementById("previewLocation");

const previewAbout =
    document.getElementById("previewAbout");

const previewInterests =
    document.getElementById("previewInterests");


const interestsContainer =
    document.getElementById("interestsContainer");

const addInterestButton =
    document.getElementById("addInterestButton");

const interestModal =
    document.getElementById("interestModal");

const closeModal =
    document.getElementById("closeModal");

const interestOptions =
    document.getElementById("interestOptions");

const characterCount =
    document.getElementById("characterCount");

const saveButton =
    document.getElementById("saveButton");

const cancelButton =
    document.getElementById("cancelButton");

const toast =
    document.getElementById("toast");




/* =========================================
   INTEREST DATA
========================================= */

const availableInterests = [

    {
        name: "Music",
        icon: "fa-music",
        color: "interest-blue"
    },

    {
        name: "Gaming",
        icon: "fa-gamepad",
        color: "interest-purple"
    },

    {
        name: "Photography",
        icon: "fa-camera",
        color: "interest-pink"
    },

    {
        name: "Travel",
        icon: "fa-plane",
        color: "interest-indigo"
    },

    {
        name: "Sports",
        icon: "fa-trophy",
        color: "interest-green"
    },

    {
        name: "Movies",
        icon: "fa-film",
        color: "interest-indigo"
    },

    {
        name: "Fitness",
        icon: "fa-dumbbell",
        color: "interest-blue"
    },

    {
        name: "Reading",
        icon: "fa-book",
        color: "interest-purple"
    },

    {
        name: "Coding",
        icon: "fa-code",
        color: "interest-indigo"
    },

    {
        name: "Food",
        icon: "fa-utensils",
        color: "interest-green"
    }

];



/* Initial interests */

let selectedInterests = [

    "Music",
    "Gaming",
    "Photography",
    "Travel",
    "Sports",
    "Movies"

];




/* =========================================
   GET INTEREST DATA
========================================= */

function getInterestData(name) {

    return availableInterests.find(
        interest => interest.name === name
    );

}




/* =========================================
   RENDER INTERESTS
========================================= */

function renderInterests() {

    interestsContainer.innerHTML = "";


    selectedInterests.forEach(function (name) {

        const data =
            getInterestData(name);


        if (!data) {
            return;
        }


        const chip =
            document.createElement("div");

        chip.className =
            `interest-chip ${data.color}`;


        chip.innerHTML = `

            <div class="interest-left">

                <i class="fa-solid ${data.icon}"></i>

                <span>
                    ${data.name}
                </span>

            </div>

            <button
                type="button"
                class="interest-delete"
                data-interest="${data.name}"
                title="Remove ${data.name}">

                <i class="fa-solid fa-xmark"></i>

            </button>

        `;


        interestsContainer.appendChild(chip);

    });


    updatePreviewInterests();

}




/* =========================================
   DELETE INTEREST
========================================= */

interestsContainer.addEventListener(
    "click",
    function (event) {

        const deleteButton =
            event.target.closest(
                ".interest-delete"
            );


        if (!deleteButton) {
            return;
        }


        const interest =
            deleteButton.dataset.interest;


        selectedInterests =
            selectedInterests.filter(
                item => item !== interest
            );


        renderInterests();

    }
);




/* =========================================
   UPDATE PREVIEW INTERESTS
========================================= */

function updatePreviewInterests() {

    previewInterests.innerHTML = "";


    selectedInterests.forEach(function (name) {

        const data =
            getInterestData(name);


        if (!data) {
            return;
        }


        const chip =
            document.createElement("div");


        chip.className =
            `preview-interest ${data.color}`;


        chip.innerHTML = `

            <i class="fa-solid ${data.icon}"></i>

            <span>
                ${data.name}
            </span>

        `;


        previewInterests.appendChild(chip);

    });

}




/* =========================================
   CREATE AVAILABLE INTEREST OPTIONS
========================================= */

function renderInterestOptions() {

    interestOptions.innerHTML = "";


    availableInterests.forEach(function (interest) {

        const button =
            document.createElement("button");


        button.type = "button";

        button.className =
            "interest-option";


        button.innerHTML = `

            <i class="fa-solid ${interest.icon}"></i>

            &nbsp;

            ${interest.name}

        `;


        if (
            selectedInterests.includes(
                interest.name
            )
        ) {

            button.style.opacity = "0.45";

            button.style.cursor = "not-allowed";

        } else {

            button.addEventListener(
                "click",
                function () {

                    selectedInterests.push(
                        interest.name
                    );


                    renderInterests();

                    renderInterestOptions();

                }
            );

        }


        interestOptions.appendChild(button);

    });

}




/* =========================================
   OPEN ADD INTEREST
========================================= */

addInterestButton.addEventListener(
    "click",
    function () {

        renderInterestOptions();

        interestModal.classList.add("show");

    }
);




/* =========================================
   CLOSE MODAL
========================================= */

closeModal.addEventListener(
    "click",
    function () {

        interestModal.classList.remove(
            "show"
        );

    }
);


interestModal.addEventListener(
    "click",
    function (event) {

        if (
            event.target === interestModal
        ) {

            interestModal.classList.remove(
                "show"
            );

        }

    }
);




/* =========================================
   PROFILE PHOTO UPLOAD
========================================= */

profileUpload.addEventListener(
    "change",
    function (event) {

        const file =
            event.target.files[0];


        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            alert(
                "Please select an image file."
            );

            return;

        }


        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                profileImage.src =
                    e.target.result;

                previewProfile.src =
                    e.target.result;

            };


        reader.readAsDataURL(file);

    }
);




/* =========================================
   COVER PHOTO UPLOAD
========================================= */

coverUpload.addEventListener(
    "change",
    function (event) {

        const file =
            event.target.files[0];


        if (!file) {
            return;
        }


        if (!file.type.startsWith("image/")) {

            alert(
                "Please select an image file."
            );

            return;

        }


        const reader =
            new FileReader();


        reader.onload =
            function (e) {

                coverImage.src =
                    e.target.result;

                previewCover.src =
                    e.target.result;

            };


        reader.readAsDataURL(file);

    }
);




/* =========================================
   LIVE PREVIEW
========================================= */

function updatePreview() {

    previewName.textContent =
        nameInput.value || "Aarav";


    previewAge.textContent =
        ageInput.value || "20";


    previewGender.textContent =
        genderInput.value;


    previewEducation.textContent =
        educationInput.value ||
        "College Student";


    previewLocation.textContent =
        locationInput.value ||
        "India";


    previewAbout.textContent =
        aboutInput.value ||
        "Tell people something about yourself.";

}




/* =========================================
   INPUT LISTENERS
========================================= */

nameInput.addEventListener(
    "input",
    updatePreview
);


ageInput.addEventListener(
    "input",
    updatePreview
);


genderInput.addEventListener(
    "change",
    updatePreview
);


educationInput.addEventListener(
    "input",
    updatePreview
);


locationInput.addEventListener(
    "input",
    updatePreview
);


aboutInput.addEventListener(
    "input",
    function () {

        updatePreview();

        updateCharacterCount();

    }
);




/* =========================================
   CHARACTER COUNT
========================================= */

function updateCharacterCount() {

    const length =
        aboutInput.value.length;


    characterCount.textContent =
        `${length}/300`;

}


updateCharacterCount();




/* =========================================
   SAVE CHANGES
========================================= */

saveButton.addEventListener(
    "click",
    function () {


        /*
         * Normally this is where you would
         * send the profile information to
         * your backend/database.
         */


        const profileData = {

            name: nameInput.value,

            age: ageInput.value,

            gender: genderInput.value,

            education:
                educationInput.value,

            location:
                locationInput.value,

            about:
                aboutInput.value,

            interests:
                selectedInterests

        };


        console.log(
            "Profile Data:",
            profileData
        );


        showToast(
            "Profile updated successfully!"
        );

    }
);




/* =========================================
   CANCEL
========================================= */

cancelButton.addEventListener(
    "click",
    function () {

        const confirmCancel =
            confirm(
                "Discard your changes?"
            );


        if (confirmCancel) {

            location.reload();

        }

    }
);




/* =========================================
   TOAST
========================================= */

function showToast(message) {

    toast.querySelector(
        "span"
    ).textContent = message;


    toast.classList.add("show");


    setTimeout(
        function () {

            toast.classList.remove(
                "show"
            );

        },
        3000
    );

}




/* =========================================
   SIDEBAR ACTIVE STATE
========================================= */

const sidebarItems =
    document.querySelectorAll(
        ".sidebar-item"
    );


sidebarItems.forEach(function (item) {

    item.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            sidebarItems.forEach(
                function (otherItem) {

                    otherItem.classList.remove(
                        "active"
                    );

                }
            );


            this.classList.add(
                "active"
            );

        }
    );

});




/* =========================================
   TOP NAVIGATION
========================================= */

const topLinks =
    document.querySelectorAll(
        ".top-navigation a"
    );


topLinks.forEach(function (link) {

    link.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

        }
    );

});




/* =========================================
   INITIAL RENDER
========================================= */

renderInterests();

updatePreview();