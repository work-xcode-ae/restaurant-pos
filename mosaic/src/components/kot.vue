<template>
  <div class="relative mx-auto mb-16 p-4">
    <!-- Alert Modal div start-->
    <div
      v-if="this.showModal"
      class="fixed inset-0 z-30 overflow-y-auto bg-black/50"
    >
      <div class="flex items-center justify-center">
        <div class="mt-24 w-full rounded-2xl bg-white p-6 shadow-2xl md:max-w-md">
          <p
            class="block text-left text-xl font-medium text-gray dark:text-gray"
          >
            <span
              class="w-3 h-3 rounded-full inline-block mr-1 bg-red-500"
            ></span>
            Not Permitted
          </p>
          <hr class="border-gray-200" />

          <p class="text-left text-xl mt-6 font-medium text-gray-500">
            Log in to access this page.
          </p>

          <div class="flex justify">
            <button
              @click="
                this.showModal = false;
                this.redirectToLogin();
              "
              class="mt-8 h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Alert Modal div end-->

    <div
      v-if="kot.filter(k => k.production === production).length === 0 && !loadingKots"
      class="flex flex-col items-center justify-center py-24 text-center"
    >
      <div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-200">
        <svg class="h-9 w-9 text-gray-500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <p class="text-lg font-semibold text-gray-900">No active orders for {{ production }}</p>
    </div>

    <div class="grid">
      <div v-for="kot in this.kot" :key="kot.name">
        <div
          :class="[kot.color]"
          class="masonry-item mb-4 inline-block h-auto w-72 overflow-hidden rounded-xl border-2 shadow-sm"
          v-if="!kot.showDiv && kot.production === production"
        >
          <div
            :class="[{ hidden: !kot.isRotated }]"
            @click="rotateCard(kot)"
            class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80"
          >
            <button
              @click="
                kot.type === 'Cancelled' || kot.type === 'Partially cancelled'
                  ? confirmOrder(kot)
                  : serveOrder(kot)
              "
              :class="[{ hidden: !kot.isRotated }]"
              class="h-12 rounded-lg bg-blue-600 px-8 text-base font-bold text-white shadow-md transition-colors hover:bg-blue-700"
            >
              {{
                kot.type === "Cancelled" || kot.type === "Partially cancelled"
                  ? "Confirm"
                  : "Serve"
              }}
            </button>
          </div>

          <!-- Card header: table, order number and time -->
          <div class="flex cursor-pointer items-start justify-between gap-2 p-3" @click="rotateCard(kot)">
            <div class="min-w-0">
              <p class="text-lg font-extrabold leading-tight text-gray-900">
                <span v-if="kot.tableortakeaway !== 'Takeaway'" class="text-sm font-medium text-gray-600">Table </span>
                {{ kot.tableortakeaway }}
              </p>
              <p class="mt-0.5 text-sm text-gray-600">
                Order
                <span class="font-bold text-gray-900">{{ this.daily_order_number ? kot.order_no : kot.invoice.slice(-4) }}</span>
              </p>
              <p class="truncate text-xs text-gray-600">{{ kot.user }}</p>
              <template v-if="kot.is_aggregator">
                <p class="text-xs text-gray-600">Aggregator <span class="font-semibold text-gray-900">{{ kot.customer_name }}</span></p>
                <p class="text-xs text-gray-600">Aggregator ID <span class="font-semibold text-gray-900">{{ kot.aggregator_id }}</span></p>
              </template>
            </div>
            <span
              :class="kot.timecolor"
              class="flex-shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xl font-bold tabular-nums"
            >{{ kot.timeRemaining }}</span>
          </div>

          <div
            v-if="['Order Modified', 'Partially cancelled', 'Cancelled', 'Duplicate'].includes(kot.type) || kot.comments"
            class="space-y-1 px-3 pb-3 text-sm"
          >
            <p v-if="kot.type === 'Order Modified'" class="font-bold text-amber-800">Order Modified</p>
            <p v-if="kot.type === 'Partially cancelled' || kot.type === 'Cancelled'" class="font-bold text-red-700">{{ kot.type }}</p>
            <p v-if="kot.type === 'Duplicate'" class="font-bold text-red-700">Duplicate KOT (CHECK WITH CAPTAIN)</p>
            <p v-show="kot.comments" class="font-medium text-gray-800">{{ kot.comments }}</p>
          </div>

          <!-- Items -->
          <div class="border-t border-gray-200 bg-white">
            <div
              v-for="kotitem in sortedKotItems(kot)"
              :key="kotitem.name"
              class="cursor-pointer border-b border-gray-100 px-3 py-2.5 last:border-b-0 hover:bg-gray-50"
              @click="
                () => {
                  toggleItemStrikeThrough(kotitem, kot);
                }
              "
            >
              <div
                :class="kotitem.striked ? 'line-through text-green-700' : 'text-gray-900'"
                class="flex items-start justify-between gap-3 text-base font-semibold"
              >
                <div class="min-w-0">
                  {{ kotitem.item_name }}
                  <span v-show="kotitem.indicate_course" class="text-sm font-medium text-gray-600">({{ kotitem.course }})</span>
                  <span
                    v-if="kot.type === 'Partially cancelled' || kot.type === 'Cancelled'"
                    class="block text-sm font-medium"
                  >[Old Qty = {{ kotitem.quantity }}]</span>
                </div>
                <span
                  :class="kotitem.striked ? 'bg-green-100' : 'bg-gray-100'"
                  class="min-w-[2rem] flex-shrink-0 rounded-lg px-2 py-0.5 text-center font-bold tabular-nums"
                >{{ kotitem.qty }}</span>
              </div>
              <p v-show="kotitem.comments" class="mt-0.5 text-sm font-medium text-amber-800">{{ kotitem.comments }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Audio Alert Message -->
    <div
      v-if="showAudioAlertMessage"
      class="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 transform rounded-lg bg-red-600 px-5 py-3 text-center text-base font-bold text-white shadow-lg"
    >
      Audio notifications disabled. Click anywhere to enable.
    </div>

    <div
      v-if="statusMessage"
      :class="[
        'fixed',
        'bottom-10',
        'right-10',
        'p-4',
        'rounded-lg',
        'font-semibold',
        'shadow-lg',
        'text-white',
        {
          'bg-green-600': isOnline,
          'bg-red-600': !isOnline,
        },
      ]"
      @transitionend="handleTransitionEnd"
    >
      {{ statusMessage }}
    </div>
  </div>
</template>

<script>
import { FrappeApp } from "frappe-js-sdk";
import Masonry from "masonry-layout";
import io from "socket.io-client";

let host = window.location.hostname;
let port = window.location.port;
let protocol = window.location.protocol;
let url = port ? `${protocol}//${host}:${port}` : `${protocol}//${host}`;
window.globalSiteName = '';
let socket; 

async function fetchAndSetSiteName() {
    try {
        const response = await fetch('/api/method/ury.ury.api.ury_kot_display.get_site_name', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const data = await response.json();
        window.globalSiteName = data.message.site_name;
        // console.log('Global Site Name:', window.globalSiteName);
    } catch (error) {
        console.error('Failed to fetch site name:', error);
    }
}

async function initializeSocket() {
    await fetchAndSetSiteName();
    if (window.globalSiteName) {
        let site = window.globalSiteName;
        let site_url = `${url}/${site}`;
        socket = io(site_url,{ withCredentials: true });
        console.log("socket == >",socket)
        socket.on('connect_error', (err) => {
            console.error("Socket connection error:", err);
        }); 
        socket.on('connect', () => {
            console.log('Socket connected:', socket.connected);
        });
    } else {
        console.error('Site name is not set. Socket cannot be initialized.');
    }
}

initializeSocket(); // Initialize the socket after fetching the site name


const frappe = new FrappeApp(url);
export default {
  // inject: ["$auth", "$socket"],
  props: ["production"],
  data() {
    return {
      kot: [],
      masonry: null,
      call: frappe.call(),
      branch: "",
      kot_channel: "",
      clickedItems: new Set(),
      struckThroughItems: {},
      loggeduser: "",
      showModal: false,
      kot_alert_time: "",
      showAudioAlertMessage: false,
      audio_alert: 0,
      isOnline: navigator.onLine,
      statusMessage: "",
      daily_order_number:0,
      loadingKots: true
    };
  },
  methods: {
    playAlertSound(path) {
      var currentDomain = window.location.origin;
      var audio_path = currentDomain + path;
      const audio = new Audio(audio_path);
      audio.play();
    },
    auth() {
      return new Promise((resolve, reject) => {
        const auth = frappe.auth();
        auth
          .getLoggedInUser()
          .then((user) => {
            this.loggeduser = user;
            resolve();
          })
          .catch((error) => {
            console.error(error);
            reject(error);
          });
      });
    },
    fetchKOT() {
      return new Promise((resolve, reject) => {
        try {
          this.call
            .get("ury.ury.api.ury_kot_display.kot_list", {})
            .then((result) => {
              console.log(result,"..............result")
              this.branch = result.message.Branch;
              this.kot_alert_time = result.message.kot_alert_time;
              this.audio_alert = result.message.audio_alert;
              this.daily_order_number = result.message.daily_order_number;
              this.kot_channel = `kot_update_${this.branch}_${this.production}`;
              this.kot = result.message.KOT;
              this.loadingKots = false;
              this.updateQtyColorTable();
              this.updateTimeRemaining();
              this.masonryLoading();
              resolve();
            })
            .catch((error) => {
              console.error(error);
              this.loadingKots = false;
              reject(error);
            });
        } catch (error) {
          this.loadingKots = false;
          reject(error);
        }
      });
    },
    rotateCard(kot) {
      this.masonryLoading();
      kot.isRotated = !kot.isRotated;
    },
    confirmOrder(kot) {
      const now = new Date();
      this.currentTime = now.toLocaleTimeString();
      this.call
        .post("ury.ury.api.ury_kot_display.confirm_cancel_kot", {
          name: kot.name,
        })
        .then((result) => {
          // kot.isHidden = !kot.isHidden;
          kot.showDiv = !kot.showDiv;
          // this.showDiv = false;

          this.removeAllItemsFromLocalStorage(kot);
          this.masonryLoading();
        })
        .catch((error) => console.error(error));
    },
    async serveOrder(kot) {
      const now = new Date();
      this.currentTime = now.toLocaleTimeString();

      this.call
        .post("ury.ury.api.ury_kot_display.serve_kot", {
          name: kot.name,
          time: this.currentTime,
        })
        .then((result) => {
          // kot.isHidden = !kot.isHidden;
          kot.showDiv = !kot.showDiv;
          // this.showDiv = false;

          this.removeAllItemsFromLocalStorage(kot);
          this.masonryLoading();
        })
        .catch((error) => console.error(error));
    },

    async orderDelayNotify(kot) {
      const now = new Date();
      this.currentTime = now.toLocaleTimeString();

      this.call
        .post(
          "ury.ury.api.ury_kot_notification.order_delay_notification",
          {
            id: kot.name,
          }
        )
        .then((result) => {
          // console.log("call backed ", result);
        })
        .catch((error) => console.error(error));
    },
    toggleItemStrikeThrough(kotitem, kot) {
      kotitem.striked = !kotitem.striked;
      localStorage.setItem(
        `${kot.name}_${kotitem.name}_strike`,
        JSON.stringify(kotitem.striked)
      );
    },

    updateColorandTable(kot, restaurant_table, type, table_takeaway, custom_merged_tables) {
      if (restaurant_table === undefined) {
        kot.tableortakeaway = "Takeaway";
      } else {
        if (table_takeaway == 1) {
          kot.tableortakeaway = "Takeaway";
        } else {
          let label = restaurant_table;
          if (custom_merged_tables) {
            const partners = custom_merged_tables
              .split(",")
              .map((name) => name.trim())
              .filter(Boolean);
            if (partners.length) {
              label = [restaurant_table, ...partners].join(" + ");
            }
          }
          kot.tableortakeaway = label;
        }
      }
      if (type == "Order Modified") {
        kot.color = "bg-amber-200 border-amber-400";
      } else if (type == "Partially cancelled" || type == "Cancelled") {
        kot.color = "bg-red-200 border-red-400";
      } else if (restaurant_table === undefined || table_takeaway == 1) {
        kot.color = "bg-blue-100 border-blue-300";
      } else {
        kot.color = "bg-white border-gray-300";
      }
      console.log(type,".............type")
    },
    updateQtyColorTable() {
      this.kot.forEach((kot) => {
        console.log(kot,"kot............")
        this.updateColorandTable(
          kot,
          kot.restaurant_table,
          kot.type,
          kot.table_takeaway,
          kot.custom_merged_tables
        );

        kot.kot_items.forEach((kotitem) => {
          const savedState = localStorage.getItem(
            `${kot.name}_${kotitem.name}_strike`
          );
          if (savedState) {
            kotitem.striked = JSON.parse(savedState);
          }
          this.calculateQty(
            kotitem,
            kotitem.quantity,
            kot.type,
            kotitem.cancelled_qty
          );
        });
      });
    },
    calculateQty(kotitem, qty, type, cancelled_qty) {
      kotitem.qty = qty;
      if (type == "Partially cancelled" || type == "Cancelled") {
        kotitem.qty = qty - cancelled_qty;
      }
    },
    removeAllItemsFromLocalStorage(kot) {
      // Get all keys in local storage
      const keys = Object.keys(localStorage);
      // Remove keys that start with `${kot.name}_`
      keys.forEach((key) => {
        if (key.startsWith(`${kot.name}_`)) {
          localStorage.removeItem(key);
        }
      });
    },

    updateTimeRemaining() {
      // console.log("update time", this.kot_channel);
      this.kot.forEach((kot) => {
        kot.timeRemaining = this.calculateTimeRemaining(kot.time);

        const timeRemaining = kot.timeRemaining.split(":");
        const minutes =
          parseInt(timeRemaining[0]) * 60 + parseInt(timeRemaining[1]);

        if (
          minutes === this.kot_alert_time &&
          kot.type !== "Cancelled" &&
          kot.type !== "Partially cancelled"
        ) {
          this.orderDelayNotify(kot);
        }
        if (minutes >= this.kot_alert_time) {
          kot.timecolor = "bg-red-600 text-white";
        } else {
          kot.timecolor = "bg-white text-gray-900 ring-1 ring-inset ring-gray-300";
        }
      });
    },
    calculateTimeRemaining(targetTime) {
      const currentTime = new Date();
      const [targetHours, targetMinutes, targetSeconds] = targetTime.split(":");
      const targetDate = new Date(
        currentTime.getFullYear(),
        currentTime.getMonth(),
        currentTime.getDate(),
        targetHours,
        targetMinutes,
        targetSeconds
      );

      const timeDifference = currentTime - targetDate;
      const hoursRemaining = Math.floor(timeDifference / 3600000);
      const minutesRemaining = Math.floor((timeDifference % 3600000) / 60000);

      return `${hoursRemaining} : ${minutesRemaining}`;
    },
    fetchkotwithmasonry() {
      return this.fetchKOT().then(() => {
        this.masonryLoading();
      });
    },
    redirectToLogin() {
      var currentDomain = window.location.origin;
      window.location.href =
        currentDomain + "/login?redirect-to=mosaic/" + this.production;
    },
    masonryLoading() {
      this.$nextTick(() => {
        this.masonry = new Masonry(this.$el.querySelector(".grid"), {
          itemSelector: ".masonry-item",
          gutter: 16,

          // Other Masonry options can be added here
        });
        this.masonry.layout();
      });
    },
    hideAudioAlertMessage() {
      this.showAudioAlertMessage = false;
    },
    handleOnline() {
      this.isOnline = true;
      this.setStatusMessage("You are online");
      this.hideStatusMessageAfterDelay();
      this.fetchKOT().then(() => {
        this.masonryLoading();
      });
    },
    handleOffline() {
      this.isOnline = false;
      this.setStatusMessage("You are Offline");
    },
    setStatusMessage(message) {
      this.statusMessage = message;
    },
    hideStatusMessageAfterDelay() {
      setTimeout(() => {
        this.statusMessage = "";
      }, 3000);
    },
    handleTransitionEnd() {
      if (!this.isOnline) {
        // Reset the status message after transition end
        this.setStatusMessage("");
      }
    },
  },
  mounted() {
    window.addEventListener("online", this.handleOnline);
    window.addEventListener("offline", this.handleOffline);
    document.addEventListener("click", this.hideAudioAlertMessage);
    const self = this;
    window.addEventListener("resize", this.masonryLoading);
    this.masonryLoading();

    this.auth()
      .then(() => {
        self.fetchKOT().then(() => {
          if (this.audio_alert === 1) {
            this.showAudioAlertMessage = true;
          }
          socket.on(this.kot_channel, (doc) => {
            if (this.audio_alert === 1) {
              this.playAlertSound(doc.audio_file);
            }
            let kottime = localStorage.getItem("kot_time");
            if (doc.last_kot_time !== null) {
              if (doc.last_kot_time !== kottime) {
                this.fetchKOT().then(() => {
                  this.masonryLoading();
                });
              }
            }
            this.kot.unshift(doc.kot);
            this.masonryLoading();
            this.updateQtyColorTable();
            this.updateTimeRemaining();
            setTimeout(()=>{
              if (doc.kot.type === "Cancelled"){
                this.fetchKOT().then(() => {
                  this.masonryLoading();
                });
              }
            },1500)
            localStorage.setItem("kot_time", doc.kot.time);
          });
        });
      })
      .catch((error) => {
        console.error("Authentication error:", error);
        this.showModal = true;
      });
    setInterval(this.updateTimeRemaining, 60000);
  },
  beforeDestroy() {
    window.removeEventListener("online", this.handleOnline);
    window.removeEventListener("offline", this.handleOffline);
    document.removeEventListener("click", this.hideAudioAlertMessage);
  },
  computed: {
    sortedKotItems() {
      return (kot) => {
        return kot.kot_items.sort((a, b) => a.serve_priority - b.serve_priority);
      };
    },
  },
};
</script>
