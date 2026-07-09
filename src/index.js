import "./styles.css";

window.dataLayer = [];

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
    parentInstance,
    url,
    blockId,
  }) {
    this.widgetIndex = widgetIndex;
    this.position = position;
    this.lastingTime = lastingTime;
    this.animationTime = animationTime;
    this.widgetMargin = widgetMargin;
    this.widgetContainer = widgetContainer;
    this.timeoutIds = [];
    this.parentInstance = parentInstance;
    this.blockId = blockId;
    this.text =
      text && text.length > 0
        ? text
        : `Welcome back User! 
    You still got something in your cart, go checkout now!`;
    this.url = url;
    this.widgetRef = document.createElement("div");
    const widgetId = this.widgetIndex;
    this.widgetRef.setAttribute("class", "widget");
    this.widgetRef.setAttribute("widgetIndex", widgetId);

    if (this.url) {
      this.widgetRef.innerHTML = `
      <a class="block-link" target="_blank" href="${this.url}"><div class="widget-text-container">${this.text}</div></a>
        `;
    } else {
      this.widgetRef.innerHTML = `
        <div class="widget-text-container">${this.text}</div>
        `;
    }
    const dataLayer = window.dataLayer || [];

    const removeBtn = document.createElement("button");
    removeBtn.setAttribute("class", "remove-button");
    removeBtn.innerHTML = "x";
    removeBtn.addEventListener("click", () => {
      dataLayer.push({
        event: "close_widget",
        widgetIndex: this.widgetIndex,
        position: this.position,
        message: text,
        url: url,
        blockId: this.blockId,
      });
      this.#removeWidget(this.widgetRef, widgetId);
    });

    this.widgetRef.appendChild(removeBtn);
    this.widgetRef.addEventListener("click", (event) => {
      if (event.target.classList.contains("remove-button")) {
        return; // Ignore the click on the excluded element
      }

      dataLayer.push({
        event: "click_widget",
        widgetIndex: this.widgetIndex,
        position: this.position,
        message: text,
        url: url,
        blockId: this.blockId,
      });
    });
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
    widgetMargin = 120,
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
  createWidget(text, url, campaignId) {
    const block = new Block({
      widgetIndex: this.#widgetIndex,
      position: this.#position,
      lastingTime: this.#lastingTime,
      animationTime: this.#animationTime,
      widgetMargin: this.#widgetMargin,
      widgetContainer: this.#widgetContainer,
      parentInstance: this,
      text,
      url,
      blockId: campaignId,
    });

    const dataLayer = window.dataLayer || [];
    dataLayer.push({
      event: "view_widget",
      widgetIndex: this.#widgetIndex,
      position: this.#position,
      message: text,
      url: url,
      blockId: campaignId,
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

  /**
   * Loads the configuration from a JSON object.
   * @param {Object} config - The configuration object.
   */
  loadConfig(config, groupSize = 3, delay) {
    if (!config || !config.campaigns) {
      return;
    }

    const delayTime = delay !== undefined ? delay : this.#lastingTime - 1000;
    const now = new Date();
    const ongoingCampaigns = config.campaigns.filter((campaign) => {
      const startTime = new Date(campaign.start_time);
      const endTime = new Date(campaign.end_time);
      return now >= startTime && now <= endTime;
    });

    const numGroups = Math.ceil(ongoingCampaigns.length / groupSize);

    for (let i = 0; i < numGroups; i++) {
      const groupCampaigns = config.campaigns.slice(
        i * groupSize,
        (i + 1) * groupSize
      );

      groupCampaigns.forEach((campaign) => {
        setTimeout(() => {
          this.createWidget(
            campaign.message,
            campaign.url,
            campaign.campaign_id
          );
        }, i * delayTime);
      });
    }
  }
  // loadConfig(config) {
  //   if (!config || !config.campaigns) {
  //     return;
  //   }

  //   const now = new Date();

  //   config.campaigns.forEach((campaign) => {
  //     const startTime = new Date(campaign.start_time);
  //     const endTime = new Date(campaign.end_time);
  //     const timeDiff = startTime - now;

  //     if (now >= startTime && now <= endTime) {
  //       this.createWidget(campaign.message);
  //     }
  //     else if (timeDiff > 0 && timeDiff <= 3600000) {
  //         setTimeout(() => {
  //           this.createWidget(campaign.message);
  //         }, timeDiff);
  //     }
  //   });
  // }
}

const dataLastingTime = document.currentScript.getAttribute("data-lastingTime");
const dataAnimationTime =
  document.currentScript.getAttribute("data-animationTime");
const dataWidgetMargin =
  document.currentScript.getAttribute("data-widgetMargin");

let options = {};
if (dataLastingTime) options.lastingTime = parseInt(dataLastingTime);
if (dataAnimationTime) options.animationTime = parseInt(dataAnimationTime);
if (dataWidgetMargin) options.widgetMargin = parseInt(dataWidgetMargin);

// Create and initialize the widget class with custom lastingTime and animationTime
const globalReminder = new Reminder(options);

window.ReminderWidget = globalReminder;

const config = {
  campaigns: [
    {
      campaign_name: "Campaign 1",
      campaign_id: 1,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 1!",
      url: "https://www.google.com",
    },
    {
      campaign_name: "Campaign 2",
      campaign_id: 2,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 2!",
    },
    {
      campaign_name: "Campaign 3",
      campaign_id: 3,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 3!",
    },
    {
      campaign_name: "Campaign 4",
      campaign_id: 4,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 4!",
    },
    {
      campaign_name: "Campaign 5",
      campaign_id: 5,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 5!",
    },
    {
      campaign_name: "Campaign 6",
      campaign_id: 6,
      start_time: "2023-08-14T09:54:20.542Z",
      end_time: "2023-08-15T09:55:20.542Z",
      message: "Welcome to Campaign 6!",
    },
  ],
};

globalReminder.loadConfig(config);
