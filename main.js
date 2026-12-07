const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

Modal.elements = [];

// Hàm tạo: Modal
function Modal(options = {}) {
    // Destructuring
    const {
        templateId,
        closeMethods = ["button", "overlay", "escape"],
        destroyOnClose = true,
        cssClass = [],
        hasFooter = false,
        onOpen,
        onClose,
    } = options;

    const template = $(`#${templateId}`);
    if (!template) {
        return console.error(`#${templateId} does not exist!`);
    }

    this._createButton = (content, cssClassString, onClick) => {
        const btn = document.createElement("button");
        btn.innerHTML = content;
        btn.className = cssClassString;
        btn.onclick = onClick;

        return btn;
    };

    // Check các method tắt modal
    this._allowButtonClose = closeMethods.includes("button");
    this._allowBackdropClose = closeMethods.includes("overlay");
    this._allowEscapeClose = closeMethods.includes("escape");

    this._getScrollbarWidth = () => {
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

    this._build = () => {
        // clone Node và lưu nội dung vào biến
        const templateContent = template.content.cloneNode(true);

        // Tạo variables tương ứng với bên DOM
        this._backdrop = document.createElement("div");
        this._backdrop.className = "modal-backdrop";

        // Nếu có áp dụng CSS riêng
        cssClass.forEach((className) => {
            if (typeof className === "string") {
                this._backdrop.classList.add(className);
            }
        });

        const container = document.createElement("div");
        container.className = "modal-container";

        // Tạo nút đóng Modal + event
        if (this._allowButtonClose) {
            const closeBtn = this._createButton(
                "&times;",
                "modal-close",
                this.close,
            );
            container.append(closeBtn);
        }

        const content = document.createElement("div");
        content.className = "modal-content";
        content.append(templateContent);
        container.append(content);

        // Thêm footer (nếu có)
        if (hasFooter) {
            this._modalFooter = document.createElement("div");
            this._modalFooter.className = "modal-footer";

            this._renderFooterContent();
            this._renderFooterButton();
            container.append(this._modalFooter);
        }

        // Thêm vào DOM
        this._backdrop.append(container);
        document.body.append(this._backdrop);
    };

    // *****FOOTER*****
    this.setFooterContent = (html) => {
        this._footerContent = html;
        this._renderFooterContent();
    };

    this._renderFooterContent = () => {
        if (this._modalFooter && this._footerContent) {
            this._modalFooter.innerHTML = this._footerContent;
        }
    };

    // ***Footer tbn***
    this._footerButtons = [];
    this.addFooterButton = (content, cssClassString, onClick) => {
        if (!hasFooter) return;
        const btn = this._createButton(content, cssClassString, onClick);
        this._footerButtons.push(btn);

        if (this._modalFooter) {
            this._modalFooter.append(btn);
        }
    };

    this._renderFooterButton = () => {
        if (this._modalFooter) {
            this._footerButtons.forEach((btn) => {
                this._modalFooter.append(btn);
            });
        }
    };

    //
    this._onTransitionEnd = (callback) => {
        this._backdrop.ontransitionend = (e) => {
            if (e.propertyName !== "transform") return;
            if (typeof callback === "function") callback();
        };
    };

    // Method mở - Khởi tạo -> event ->
    this.open = () => {
        if (!Modal.elements.includes(this)) {
            Modal.elements.push(this);
        }

        if (!this._backdrop) {
            this._build();
        }

        // Để không mất hiệu ứng mở modal
        setTimeout(() => {
            this._backdrop.classList.add("show");
        }, 0);

        // Tắt scrolling dưới Modal
        document.body.classList.add("no-scrolling");
        document.body.style.paddingRight = this._getScrollbarWidth() + "px";

        // Gọi onOpen() khi hết effects
        this._onTransitionEnd(onOpen);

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
    this._handleEscapeEvent = (e) => {
        const lastModal = Modal.elements[Modal.elements.length - 1];
        if (e.key === "Escape" && this === lastModal) {
            this.close();
        }
    };

    // Method đóng
    this.close = (destroy = destroyOnClose) => {
        this._backdrop.classList.remove("show");
        Modal.elements.pop();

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
            if (!Modal.elements.length) {
                document.body.classList.remove("no-scrolling");
                document.body.style.paddingRight = "";
            }

            if (typeof onClose === "function") onClose();
        });
    };

    this.destroy = () => {
        this.close(true);
    };
}
// modal2.open();
// modal2.close(true) === modal2.destroy();
// modal2.setFooterContent("HTML string");
// modal2.addFooterButton("Cancel", "class-1 class-2", (e) => {});
// modal2.addFooterButton("Agree", "class-3 class-4", (e) => {});

// Khởi tạo 1 object Modal
// const modal = new Modal();

// Modal 1
const modal1 = new Modal({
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
const modal2 = new Modal({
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
const modal3 = new Modal({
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

modal3.addFooterButton("Danger", "modal-btn danger pull-left", (e) => {
    alert("Danger Clicked!");
});

modal3.addFooterButton("Cancel", "modal-btn", (e) => {
    modal3.close();
});

modal3.addFooterButton("<span>Agree</span>", "modal-btn primary", (e) => {
    console.log("Agree clicked");
    modal3.close();
});

$("#open-modal-3").onclick = () => {
    const modalElement = modal3.open();
};
