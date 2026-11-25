export default class SBEventManager {
  events: { [event: string]: Event } = {};

  callbackFunctions: { [event: string]: (this: Document, ev: any) => any } = {};

  delegationFunctions: { [event: string]: { [key: number]: { ctx: any; cb: Function } } } = {};

  regEvent(event) {
    if (typeof this.events[event] === 'undefined') {
      this.delegationFunctions[event] = {};
      this.events[event] = new Event(event);
      this.callbackFunctions[event] = (ev) => {
        for (const key in this.delegationFunctions[event]) {
          if (this.delegationFunctions[event].hasOwnProperty(key)) {
            const delegation = this.delegationFunctions[event][key];
            delegation.cb.call(delegation.ctx);
          }
        }
      };
      window.document.addEventListener(event, this.callbackFunctions[event], false);
    }
  }

  listenEvent(event, cb, ctx) {
    if (this.events[event] && typeof cb === 'function') {
      this.delegationFunctions[event][ctx.node.name] = { cb, ctx };
    }
  }

  removeListener(event, ctx) {
    if (this.events[event]) {
      delete this.delegationFunctions[event][ctx.node.name];
    }
  }

  removeListeners(ctx) {
    for (const event in this.delegationFunctions) {
      if (this.delegationFunctions.hasOwnProperty(event)) {
        delete this.delegationFunctions[event][ctx.node.name];
      }
    }
  }

  dispatchEvent(event) {
    // console.log('dispatchEvent:', event, this.events[event]);
    if (this.events[event]) {
      window.document.dispatchEvent(this.events[event]);
    }
  }

  clear() {
    for (const event in this.delegationFunctions) {
      if (this.delegationFunctions.hasOwnProperty(event)) {
        this.delegationFunctions[event] = {};
      }
    }
  }
}
