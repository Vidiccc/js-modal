const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

Popzy.elements = [];

// Hàm tạo: Modal
function Popzy(options = {}) {
    this.opt = Object.assign(
        {
            // templateId,
            closeMethods: ["button", "overlay", "escape"],
            destroyOnClose: true,
            cssClass: [],
            hasFooter: false,
            // onOpen,
            // onClose,
        },
        options,
    );

    this.template = $(`#${this.opt.templateId}`);
    if (!this.template) {
        return console.error(`#${this.opt.templateId} does not exist!`);
    }

    // Check các method tắt modal
    const { closeMethods } = this.opt;
    this._allowButtonClose = closeMethods.includes("button");
    this._allowBackdropClose = closeMethods.includes("overlay");
    this._allowEscapeClose = closeMethods.includes("escape");

    this._footerButtons = [];
    this._handleEscapeEvent = this._handleEscapeEvent.bind(this);
}
Popzy.prototype._createButton = function (content, cssClassString, onClick) {
    const btn = document.createElement("button");
    btn.innerHTML = content;
    btn.className = cssClassString;
    btn.onclick = onClick;

    return btn;
};

Popzy.prototype._build = function () {
    // clone Node và lưu nội dung vào biến
    const templateContent = this.template.content.cloneNode(true);

    // Tạo variables tương ứng với bên DOM
    this._backdrop = document.createElement("div");
    this._backdrop.className = "popzy__backdrop";

    // Nếu có áp dụng CSS riêng
    this.opt.cssClass.forEach((className) => {
        if (typeof className === "string") {
            this._backdrop.classList.add(className);
        }
    });

    const container = document.createElement("div");
    container.className = "popzy__container";

    // Tạo nút đóng Modal + event
    if (this._allowButtonClose) {
        const closeBtn = this._createButton("&times;", "popzy__close", () =>
            this.close(),
        );
        container.append(closeBtn);
    }

    const content = document.createElement("div");
    content.className = "popzy__content";
    content.append(templateContent);
    container.append(content);

    // Thêm footer (nếu có)
    if (this.opt.hasFooter) {
        this._modalFooter = document.createElement("div");
        this._modalFooter.className = "popzy__footer";

        this._renderFooterContent();
        this._renderFooterButton();
        container.append(this._modalFooter);
    }

    // Thêm vào DOM
    this._backdrop.append(container);
    document.body.append(this._backdrop);
};

// *****FOOTER*****
Popzy.prototype.setFooterContent = function (html) {
    this._footerContent = html;
    this._renderFooterContent();
};

Popzy.prototype._renderFooterContent = function () {
    if (this._modalFooter && this._footerContent) {
        this._modalFooter.innerHTML = this._footerContent;
    }
};

// ***Footer btn***
Popzy.prototype.addFooterButton = function (content, cssClassString, onClick) {
    if (!this.opt.hasFooter) return;
    const btn = this._createButton(content, cssClassString, onClick);
    this._footerButtons.push(btn);

    if (this._modalFooter) {
        this._modalFooter.append(btn);
    }
};

Popzy.prototype._renderFooterButton = function () {
    if (this._modalFooter) {
        this._footerButtons.forEach((btn) => {
            this._modalFooter.append(btn);
        });
    }
};

//
Popzy.prototype._onTransitionEnd = function (callback) {
    this._backdrop.ontransitionend = (e) => {
        if (e.propertyName !== "transform") return;
        if (typeof callback === "function") callback();
    };
};

// Method mở - Khởi tạo -> event ->
Popzy.prototype.open = function () {
    if (!Popzy.elements.includes(this)) {
        Popzy.elements.push(this);
    }

    if (!this._backdrop) {
        this._build();
    }

    // Để không mất hiệu ứng mở modal
    setTimeout(() => {
        this._backdrop.classList.add("popzy--show");
    }, 0);

    // Tắt scrolling dưới Modal
    document.body.classList.add("popzy--no-scrolling");
    document.body.style.paddingRight = this._getScrollbarWidth() + "px";

    // Gọi onOpen() khi hết effects
    this._onTransitionEnd(this.opt.onOpen);

    // Event
    if (this._allowBackdropClose) {
        this._backdrop.onclick = (e) => {
            if (e.target === this._backdrop) {
                this.close();
            }
        };
    }

    // Check event Escape
    if (this._allowEscapeClose) {
        document.addEventListener("keydown", this._handleEscapeEvent);
    }

    return this._backdrop;
};

// Callback cho event của Escape
Popzy.prototype._handleEscapeEvent = function (e) {
    const lastModal = Popzy.elements[Popzy.elements.length - 1];
    console.log(this);

    if (e.key === "Escape" && this === lastModal) {
        this.close();
    }
};

// Method đóng
Popzy.prototype.close = function (destroy = this.opt.destroyOnClose) {
    this._backdrop.classList.remove("popzy--show");
    Popzy.elements.pop();

    // Gỡ event của Escape
    if (this._allowEscapeClose) {
        document.removeEventListener("keydown", this._handleEscapeEvent);
    }

    // Gọi reset + onClose() khi hết effects
    this._onTransitionEnd(() => {
        if (this._backdrop && destroy) {
            this._backdrop.remove();

            this._backdrop = null;
            this._modalFooter = null;
        }

        // Enable scrolling
        if (!Popzy.elements.length) {
            document.body.classList.remove("popzy--no-scrolling");
            document.body.style.paddingRight = "";
        }

        if (typeof this.opt.onClose === "function") this.opt.onClose();
    });
};

Popzy.prototype.destroy = function () {
    this.close(true);
};

Popzy.prototype._getScrollbarWidth = function () {
    if (this._scrollbarWidth) return this._scrollbarWidth;

    const div = document.createElement("div");
    Object.assign(div.style, {
        overflow: "scroll",
        position: "absolute",
        top: "-9999px",
    });

    document.body.appendChild(div);
    this._scrollbarWidth = div.offsetWidth - div.clientWidth;
    document.body.removeChild(div);

    return this._scrollbarWidth;
};

// modal2.open();
// modal2.close(true) === modal2.destroy();
// modal2.setFooterContent("HTML string");
// modal2.addFooterButton("Cancel", "class-1 class-2", (e) => {});
// modal2.addFooterButton("Agree", "class-3 class-4", (e) => {});

// Khởi tạo 1 object Modal
// const modal = new Modal();

// Modal 1
const modal1 = new Popzy({
    templateId: "modal-1",
    closeMethods: ["escape", "overlay"],
    destroyOnClose: false,
});

// Từ object Modal tạo modal, truyền vào chuỗi html
$("#open-modal-1").onclick = () => {
    const modalElement = modal1.open();
    const img = modalElement.querySelector("img");
    console.log(img);
};

// Modal 2
const modal2 = new Popzy({
    templateId: "modal-2",
    closeMethods: ["button", "escape", "overlay"],
    hasFooter: true,
    cssClass: ["class1", "class2", "class3"],
    onOpen: () => {
        console.log("Modal opened");
    },
    onClose: () => {
        console.log("Modal closed");
    },
});

$("#open-modal-2").onclick = () => {
    const modalElement = modal2.open();
    const form = modalElement.querySelector("#login-form");
    if (form) {
        form.onsubmit = function (e) {
            e.preventDefault();
            const formData = {
                email: form.querySelector("#email").value.trim(),
                password: form.querySelector("#password").value.trim(),
            };

            console.log(formData);
        };
    }
};

// Modal 3
const modal3 = new Popzy({
    templateId: "modal-3",
    closeMethods: ["overlay"],
    hasFooter: true,
    onOpen: () => {
        console.log("Modal opened");
    },
    onClose: () => {
        console.log("Modal closed");
    },
});

modal3.setFooterContent("Footer1");

modal3.addFooterButton(
    "Danger",
    "popzy__btn popzy__btn--danger popzy__btn--pull-left",
    (e) => {
        alert("Danger Clicked!");
    },
);

modal3.addFooterButton("Cancel", "popzy__btn", (e) => {
    modal3.close();
});

modal3.addFooterButton(
    "<span>Agree</span>",
    "popzy__btn popzy__btn--primary",
    (e) => {
        console.log("Agree clicked");
        modal3.close();
    },
);

$("#open-modal-3").onclick = () => {
    const modalElement = modal3.open();
};
