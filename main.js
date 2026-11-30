const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

{
    /* <div class="modal-backdrop">
    <div class="modal-container">
        <button class="modal-close" type="button">
            &times;
        </button>
        <div class="modal-content">
            ...
        </div>
    </div>
</div>; */
}

// Hàm tạo: Modal
function Modal(options = {}) {
    // Destructuring
    const {
        templateId,
        closeMethods = ["button", "overlay", "escape"],
        destroyOnClose = true,
        cssClass = [],
        hasFooter,
        onOpen,
        onClose,
    } = options;

    const template = $(`#${templateId}`);
    if (!template) {
        return console.error(`#${templateId} does not exist!`);
    }

    // Check isOpen
    let isOpen = false;
    let isInDom = false;

    // Add footer btn
    function addFooterButton(content, cssClassString, callbackEvent) {}

    // Check các method tắt modal
    this._allowButtonClose = closeMethods.includes("button");
    this._allowBackdropClose = closeMethods.includes("overlay");
    this._allowEscapeClose = closeMethods.includes("escape");

    function getScrollbarWidth() {
        if (getScrollbarWidth.result === undefined) {
            const div = document.createElement("div");

            Object.assign(div.style, {
                overflow: "scroll",
                position: "absolute",
                top: "-9999px",
            });

            document.body.appendChild(div);
            const scrollbarWidth = div.offsetWidth - div.clientWidth;
            document.body.removeChild(div);

            getScrollbarWidth.result = scrollbarWidth;
            return scrollbarWidth;
        }

        return getScrollbarWidth.result;
    }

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

        // Event đóng ở nút
        if (this._allowButtonClose) {
            const closeBtn = document.createElement("button");
            closeBtn.className = "modal-close";
            closeBtn.innerHTML = "&times;";

            container.append(closeBtn);
            closeBtn.onclick = () => this.close();
        }

        const content = document.createElement("div");
        content.className = "modal-content";

        // Thêm vào DOM
        content.append(templateContent);
        container.append(content);
        this._backdrop.append(container);
        document.body.append(this._backdrop);
        isInDom = true;
    };

    // Method mở - Khởi tạo -> event ->
    this.open = () => {
        if (!isInDom) {
            this._build();
        }

        // Thêm footer (nếu có)
        if (hasFooter) {
            // const footer = document.createElement("footer");
            // footer.className = "modal-footer";
            // container.append(footer);
        }

        // Để không mất hiệu ứng mở modal
        setTimeout(() => {
            this._backdrop.classList.add("show");
        }, 0);

        // Tắt scrolling dưới Modal
        document.body.classList.add("no-scrolling");
        document.body.style.paddingRight = getScrollbarWidth() + "px";

        // Gọi onOpen() khi hết effects
        this._backdrop.ontransitionend = (e) => {
            if (e.propertyName !== "transform") return;

            isOpen = true;
            if (typeof onOpen === "function") {
                onOpen();
            }
        };

        // Event
        if (this._allowBackdropClose) {
            this._backdrop.onclick = (e) => {
                if (e.target === this._backdrop) {
                    this.close();
                }
            };
        }

        if (this._allowEscapeClose) {
            document.onkeydown = (e) => {
                if (e.key === "Escape" && isOpen) {
                    this.close();
                }
            };
        }

        return this._backdrop;
    };

    // Method đóng
    this.close = (destroy = destroyOnClose) => {
        this._backdrop.classList.remove("show");
        this._backdrop.ontransitionend = (e) => {
            if (e.propertyName !== "transform") return;

            if (this._backdrop && destroy) {
                this._backdrop.remove();
                isInDom = false;
            }

            isOpen = false;
            if (typeof onClose === "function") {
                onClose();
            }
        };
        document.body.classList.remove("no-scrolling");
        document.body.style.paddingRight = "";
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

    // modal1.close();

    const img = modalElement.querySelector("img");
    console.log(img);
};

// Modal 2
const modal2 = new Modal({
    templateId: "modal-2",
    // closeMethods: ['button', 'overlay', 'escape'],
    closeMethods: ["button"],
    hasFooter: true,
    cssClass: ["class1", "class2", "class3"],
    onOpen: () => {
        console.log("Modal opened");
        return 0;
    },
    onClose: () => {
        console.log("Modal closed");
    },
});

$("#open-modal-2").onclick = () => {
    const modalElement = modal2.open();

    // modal2.close();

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
