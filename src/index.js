import './styles.css';

/**
 * Represents a Block widget.
 */
class Block {
  /**
   * @param {Object} options - The options for creating the Block.
   * @param {number} options.widgetIndex - The index of the widget.
   * @param {number} options.position - The position of the widget.
   * @param {number} options.lastingTime - The lasting time of the widget.
   * @param {number} options.animationTime - The animation time of the widget.
   * @param {number} options.widgetMargin - The margin of the widget.
   * @param {HTMLElement} options.widgetContainer - The container for the widget.
   * @param {string} [options.text] - The text content for the widget.
   * @param {Reminder} options.parentInstance - The parent Reminder instance.
   */
  constructor({
    widgetIndex,
    position,
    lastingTime,
    animationTime,
    widgetMargin,
    widgetContainer,
    text,
    parentInstance
  }) {
    this.widgetIndex = widgetIndex;
    this.position = position;
    this.lastingTime = lastingTime;
    this.animationTime = animationTime;
    this.widgetMargin = widgetMargin;
    this.widgetContainer = widgetContainer;
    this.timeoutIds = [];
    this.parentInstance = parentInstance;
    this.text =
      text && text.length > 0
        ? text
        : `Welcome back User! 
    You still got something in your cart, go checkout now!`;

    this.widgetRef = document.createElement("div");
    const widgetId = this.widgetIndex;
    this.widgetRef.setAttribute("class", "widget");
    this.widgetRef.setAttribute("widgetIndex", widgetId);

    this.widgetRef.innerHTML = `
        <div class="widget-text-container">${this.text}</div>
        `;

    const removeBtn = document.createElement("button");
    removeBtn.setAttribute("class", "remove-button");
    removeBtn.innerHTML = "x";
    removeBtn.addEventListener("click", () => {
      this.#removeWidget(this.widgetRef, widgetId);
    });

    this.widgetRef.appendChild(removeBtn);
    this.widgetRef.style = `top: ${20 + this.widgetMargin * this.position}px;`;
    this.widgetContainer.appendChild(this.widgetRef);
    this.#addWidgetTimeouts(this.widgetRef, this.timeoutIds);
  }
  /**
   * Adds timeouts for widget removal animation.
   * @private
   * @param {HTMLElement} widgetRef - The reference to the widget element.
   * @param {number[]} timeoutIds - An array to store timeout IDs.
   */
  #addWidgetTimeouts(widgetRef, timeoutIds) {
    timeoutIds.push(
      setTimeout(() => {
        widgetRef.setAttribute("class", "widget removed");
      }, this.lastingTime - this.animationTime)
    );

    timeoutIds.push(
      setTimeout(() => {
        this.#removeWidget(widgetRef, widgetRef.getAttribute("widgetIndex"));
      }, this.lastingTime)
    );

    widgetRef.setAttribute("dataTimeoutIds", JSON.stringify(timeoutIds));
  }
  /**
   * Removes the widget and updates the position.
   * @private
   * @param {HTMLElement} widget - The reference to the widget element.
   * @param {number} widgetId - The ID of the widget.
   */
  #removeWidget(widget, widgetId) {
    const ids = JSON.parse(widget.getAttribute("dataTimeoutIds"));
    ids.forEach((id) => clearTimeout(id));
    widget.setAttribute("class", "widget removed");
    setTimeout(() => {
      widget.remove();
      (() => {
        this.parentInstance.reducePosition();
      })();
      this.widgetContainer.childNodes.forEach((ele) => {
        if (ele.getAttribute("widgetIndex") > widgetId) {
          ele.style.top = `${
            parseInt(ele.style.top, 10) - this.widgetMargin
          }px`;
        }
      });
    }, this.animationTime);
  }
}

class Reminder {
  /**
   * @param {Object} options - The options for creating the Reminder.
   * @param {number} [options.lastingTime=5000] - The default lasting time for widgets.
   * @param {number} [options.animationTime=200] - The default animation time for widgets.
   * @param {number} [options.widgetMargin=120] - The default margin for widgets.
   */

  #bodyElement;
  #widgetIndex;
  #position;
  #lastingTime;
  #animationTime;
  #widgetMargin;
  #widgetContainer;

  constructor({
    lastingTime = 5000,
    animationTime = 200,
    widgetMargin = 120
  } = {}) {
    this.#bodyElement = document.querySelector("body");
    this.#widgetIndex = 0;
    this.#position = 0;
    this.#lastingTime = lastingTime;
    this.#animationTime = animationTime;
    this.#widgetMargin = widgetMargin;
    this.#widgetContainer = this.#createWidgetContainer();
  }

  /**
   * Creates the widget container element and appends it to the body.
   * @private
   * @returns {HTMLElement} The widget container element.
   */
  #createWidgetContainer() {
    const widgetContainer = document.createElement("div");
    widgetContainer.setAttribute("class", "widget-container");
    this.#bodyElement.appendChild(widgetContainer);
    return widgetContainer;
  }

  /**
   * Creates a new widget.
   * @param {string} [text] - The optional text content for the widget.
   */
  createWidget(text) {
    const block = new Block({
      widgetIndex: this.#widgetIndex,
      position: this.#position,
      lastingTime: this.#lastingTime,
      animationTime: this.#animationTime,
      widgetMargin: this.#widgetMargin,
      widgetContainer: this.#widgetContainer,
      parentInstance: this,
      text
    });

    this.#position += 1;
    this.#widgetIndex += 1;
  }

  /**
   * Reduces the position value by 1.
   */
  reducePosition() {
    this.#position -= 1;
  }
}

// Create and initialize the widget class
const globalReminder = new Reminder();
window.ReminderWidget = globalReminder;