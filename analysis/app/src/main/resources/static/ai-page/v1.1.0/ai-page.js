var as = { exports: {} }, hl = {}, cs = { exports: {} }, R = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var or = Symbol.for("react.element"), Pc = Symbol.for("react.portal"), zc = Symbol.for("react.fragment"), Lc = Symbol.for("react.strict_mode"), Tc = Symbol.for("react.profiler"), Rc = Symbol.for("react.provider"), Ic = Symbol.for("react.context"), Mc = Symbol.for("react.forward_ref"), Dc = Symbol.for("react.suspense"), Oc = Symbol.for("react.memo"), Fc = Symbol.for("react.lazy"), Zu = Symbol.iterator;
function $c(e) {
  return e === null || typeof e != "object" ? null : (e = Zu && e[Zu] || e["@@iterator"], typeof e == "function" ? e : null);
}
var fs = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, ds = Object.assign, ps = {};
function xn(e, t, n) {
  this.props = e, this.context = t, this.refs = ps, this.updater = n || fs;
}
xn.prototype.isReactComponent = {};
xn.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
xn.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function ms() {
}
ms.prototype = xn.prototype;
function bi(e, t, n) {
  this.props = e, this.context = t, this.refs = ps, this.updater = n || fs;
}
var eu = bi.prototype = new ms();
eu.constructor = bi;
ds(eu, xn.prototype);
eu.isPureReactComponent = !0;
var Ju = Array.isArray, hs = Object.prototype.hasOwnProperty, tu = { current: null }, vs = { key: !0, ref: !0, __self: !0, __source: !0 };
function ys(e, t, n) {
  var r, l = {}, i = null, u = null;
  if (t != null) for (r in t.ref !== void 0 && (u = t.ref), t.key !== void 0 && (i = "" + t.key), t) hs.call(t, r) && !vs.hasOwnProperty(r) && (l[r] = t[r]);
  var o = arguments.length - 2;
  if (o === 1) l.children = n;
  else if (1 < o) {
    for (var s = Array(o), f = 0; f < o; f++) s[f] = arguments[f + 2];
    l.children = s;
  }
  if (e && e.defaultProps) for (r in o = e.defaultProps, o) l[r] === void 0 && (l[r] = o[r]);
  return { $$typeof: or, type: e, key: i, ref: u, props: l, _owner: tu.current };
}
function Ac(e, t) {
  return { $$typeof: or, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function nu(e) {
  return typeof e == "object" && e !== null && e.$$typeof === or;
}
function Uc(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var qu = /\/+/g;
function Il(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? Uc("" + e.key) : t.toString(36);
}
function Tr(e, t, n, r, l) {
  var i = typeof e;
  (i === "undefined" || i === "boolean") && (e = null);
  var u = !1;
  if (e === null) u = !0;
  else switch (i) {
    case "string":
    case "number":
      u = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case or:
        case Pc:
          u = !0;
      }
  }
  if (u) return u = e, l = l(u), e = r === "" ? "." + Il(u, 0) : r, Ju(l) ? (n = "", e != null && (n = e.replace(qu, "$&/") + "/"), Tr(l, t, n, "", function(f) {
    return f;
  })) : l != null && (nu(l) && (l = Ac(l, n + (!l.key || u && u.key === l.key ? "" : ("" + l.key).replace(qu, "$&/") + "/") + e)), t.push(l)), 1;
  if (u = 0, r = r === "" ? "." : r + ":", Ju(e)) for (var o = 0; o < e.length; o++) {
    i = e[o];
    var s = r + Il(i, o);
    u += Tr(i, t, n, s, l);
  }
  else if (s = $c(e), typeof s == "function") for (e = s.call(e), o = 0; !(i = e.next()).done; ) i = i.value, s = r + Il(i, o++), u += Tr(i, t, n, s, l);
  else if (i === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return u;
}
function dr(e, t, n) {
  if (e == null) return e;
  var r = [], l = 0;
  return Tr(e, r, "", "", function(i) {
    return t.call(n, i, l++);
  }), r;
}
function Vc(e) {
  if (e._status === -1) {
    var t = e._result;
    t = t(), t.then(function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 1, e._result = n);
    }, function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 2, e._result = n);
    }), e._status === -1 && (e._status = 0, e._result = t);
  }
  if (e._status === 1) return e._result.default;
  throw e._result;
}
var ce = { current: null }, Rr = { transition: null }, Bc = { ReactCurrentDispatcher: ce, ReactCurrentBatchConfig: Rr, ReactCurrentOwner: tu };
function gs() {
  throw Error("act(...) is not supported in production builds of React.");
}
R.Children = { map: dr, forEach: function(e, t, n) {
  dr(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return dr(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return dr(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!nu(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
R.Component = xn;
R.Fragment = zc;
R.Profiler = Tc;
R.PureComponent = bi;
R.StrictMode = Lc;
R.Suspense = Dc;
R.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Bc;
R.act = gs;
R.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = ds({}, e.props), l = e.key, i = e.ref, u = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (i = t.ref, u = tu.current), t.key !== void 0 && (l = "" + t.key), e.type && e.type.defaultProps) var o = e.type.defaultProps;
    for (s in t) hs.call(t, s) && !vs.hasOwnProperty(s) && (r[s] = t[s] === void 0 && o !== void 0 ? o[s] : t[s]);
  }
  var s = arguments.length - 2;
  if (s === 1) r.children = n;
  else if (1 < s) {
    o = Array(s);
    for (var f = 0; f < s; f++) o[f] = arguments[f + 2];
    r.children = o;
  }
  return { $$typeof: or, type: e.type, key: l, ref: i, props: r, _owner: u };
};
R.createContext = function(e) {
  return e = { $$typeof: Ic, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: Rc, _context: e }, e.Consumer = e;
};
R.createElement = ys;
R.createFactory = function(e) {
  var t = ys.bind(null, e);
  return t.type = e, t;
};
R.createRef = function() {
  return { current: null };
};
R.forwardRef = function(e) {
  return { $$typeof: Mc, render: e };
};
R.isValidElement = nu;
R.lazy = function(e) {
  return { $$typeof: Fc, _payload: { _status: -1, _result: e }, _init: Vc };
};
R.memo = function(e, t) {
  return { $$typeof: Oc, type: e, compare: t === void 0 ? null : t };
};
R.startTransition = function(e) {
  var t = Rr.transition;
  Rr.transition = {};
  try {
    e();
  } finally {
    Rr.transition = t;
  }
};
R.unstable_act = gs;
R.useCallback = function(e, t) {
  return ce.current.useCallback(e, t);
};
R.useContext = function(e) {
  return ce.current.useContext(e);
};
R.useDebugValue = function() {
};
R.useDeferredValue = function(e) {
  return ce.current.useDeferredValue(e);
};
R.useEffect = function(e, t) {
  return ce.current.useEffect(e, t);
};
R.useId = function() {
  return ce.current.useId();
};
R.useImperativeHandle = function(e, t, n) {
  return ce.current.useImperativeHandle(e, t, n);
};
R.useInsertionEffect = function(e, t) {
  return ce.current.useInsertionEffect(e, t);
};
R.useLayoutEffect = function(e, t) {
  return ce.current.useLayoutEffect(e, t);
};
R.useMemo = function(e, t) {
  return ce.current.useMemo(e, t);
};
R.useReducer = function(e, t, n) {
  return ce.current.useReducer(e, t, n);
};
R.useRef = function(e) {
  return ce.current.useRef(e);
};
R.useState = function(e) {
  return ce.current.useState(e);
};
R.useSyncExternalStore = function(e, t, n) {
  return ce.current.useSyncExternalStore(e, t, n);
};
R.useTransition = function() {
  return ce.current.useTransition();
};
R.version = "18.3.1";
cs.exports = R;
var D = cs.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Hc = D, Wc = Symbol.for("react.element"), Qc = Symbol.for("react.fragment"), Kc = Object.prototype.hasOwnProperty, Gc = Hc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, Yc = { key: !0, ref: !0, __self: !0, __source: !0 };
function ks(e, t, n) {
  var r, l = {}, i = null, u = null;
  n !== void 0 && (i = "" + n), t.key !== void 0 && (i = "" + t.key), t.ref !== void 0 && (u = t.ref);
  for (r in t) Kc.call(t, r) && !Yc.hasOwnProperty(r) && (l[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) l[r] === void 0 && (l[r] = t[r]);
  return { $$typeof: Wc, type: e, key: i, ref: u, props: l, _owner: Gc.current };
}
hl.Fragment = Qc;
hl.jsx = ks;
hl.jsxs = ks;
as.exports = hl;
var a = as.exports, xs = { exports: {} }, we = {}, ws = { exports: {} }, Ss = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
(function(e) {
  function t(S, P) {
    var L = S.length;
    S.push(P);
    e: for (; 0 < L; ) {
      var F = L - 1 >>> 1, G = S[F];
      if (0 < l(G, P)) S[F] = P, S[L] = G, L = F;
      else break e;
    }
  }
  function n(S) {
    return S.length === 0 ? null : S[0];
  }
  function r(S) {
    if (S.length === 0) return null;
    var P = S[0], L = S.pop();
    if (L !== P) {
      S[0] = L;
      e: for (var F = 0, G = S.length, zt = G >>> 1; F < zt; ) {
        var it = 2 * (F + 1) - 1, Qe = S[it], Ke = it + 1, Lt = S[Ke];
        if (0 > l(Qe, L)) Ke < G && 0 > l(Lt, Qe) ? (S[F] = Lt, S[Ke] = L, F = Ke) : (S[F] = Qe, S[it] = L, F = it);
        else if (Ke < G && 0 > l(Lt, L)) S[F] = Lt, S[Ke] = L, F = Ke;
        else break e;
      }
    }
    return P;
  }
  function l(S, P) {
    var L = S.sortIndex - P.sortIndex;
    return L !== 0 ? L : S.id - P.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var i = performance;
    e.unstable_now = function() {
      return i.now();
    };
  } else {
    var u = Date, o = u.now();
    e.unstable_now = function() {
      return u.now() - o;
    };
  }
  var s = [], f = [], y = 1, h = null, m = 3, g = !1, v = !1, w = !1, T = typeof setTimeout == "function" ? setTimeout : null, d = typeof clearTimeout == "function" ? clearTimeout : null, c = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function p(S) {
    for (var P = n(f); P !== null; ) {
      if (P.callback === null) r(f);
      else if (P.startTime <= S) r(f), P.sortIndex = P.expirationTime, t(s, P);
      else break;
      P = n(f);
    }
  }
  function k(S) {
    if (w = !1, p(S), !v) if (n(s) !== null) v = !0, _t(E);
    else {
      var P = n(f);
      P !== null && Pt(k, P.startTime - S);
    }
  }
  function E(S, P) {
    v = !1, w && (w = !1, d(_), _ = -1), g = !0;
    var L = m;
    try {
      for (p(P), h = n(s); h !== null && (!(h.expirationTime > P) || S && !re()); ) {
        var F = h.callback;
        if (typeof F == "function") {
          h.callback = null, m = h.priorityLevel;
          var G = F(h.expirationTime <= P);
          P = e.unstable_now(), typeof G == "function" ? h.callback = G : h === n(s) && r(s), p(P);
        } else r(s);
        h = n(s);
      }
      if (h !== null) var zt = !0;
      else {
        var it = n(f);
        it !== null && Pt(k, it.startTime - P), zt = !1;
      }
      return zt;
    } finally {
      h = null, m = L, g = !1;
    }
  }
  var j = !1, C = null, _ = -1, $ = 5, z = -1;
  function re() {
    return !(e.unstable_now() - z < $);
  }
  function Oe() {
    if (C !== null) {
      var S = e.unstable_now();
      z = S;
      var P = !0;
      try {
        P = C(!0, S);
      } finally {
        P ? Fe() : (j = !1, C = null);
      }
    } else j = !1;
  }
  var Fe;
  if (typeof c == "function") Fe = function() {
    c(Oe);
  };
  else if (typeof MessageChannel < "u") {
    var lt = new MessageChannel(), Ct = lt.port2;
    lt.port1.onmessage = Oe, Fe = function() {
      Ct.postMessage(null);
    };
  } else Fe = function() {
    T(Oe, 0);
  };
  function _t(S) {
    C = S, j || (j = !0, Fe());
  }
  function Pt(S, P) {
    _ = T(function() {
      S(e.unstable_now());
    }, P);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(S) {
    S.callback = null;
  }, e.unstable_continueExecution = function() {
    v || g || (v = !0, _t(E));
  }, e.unstable_forceFrameRate = function(S) {
    0 > S || 125 < S ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : $ = 0 < S ? Math.floor(1e3 / S) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return m;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(s);
  }, e.unstable_next = function(S) {
    switch (m) {
      case 1:
      case 2:
      case 3:
        var P = 3;
        break;
      default:
        P = m;
    }
    var L = m;
    m = P;
    try {
      return S();
    } finally {
      m = L;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function(S, P) {
    switch (S) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        S = 3;
    }
    var L = m;
    m = S;
    try {
      return P();
    } finally {
      m = L;
    }
  }, e.unstable_scheduleCallback = function(S, P, L) {
    var F = e.unstable_now();
    switch (typeof L == "object" && L !== null ? (L = L.delay, L = typeof L == "number" && 0 < L ? F + L : F) : L = F, S) {
      case 1:
        var G = -1;
        break;
      case 2:
        G = 250;
        break;
      case 5:
        G = 1073741823;
        break;
      case 4:
        G = 1e4;
        break;
      default:
        G = 5e3;
    }
    return G = L + G, S = { id: y++, callback: P, priorityLevel: S, startTime: L, expirationTime: G, sortIndex: -1 }, L > F ? (S.sortIndex = L, t(f, S), n(s) === null && S === n(f) && (w ? (d(_), _ = -1) : w = !0, Pt(k, L - F))) : (S.sortIndex = G, t(s, S), v || g || (v = !0, _t(E))), S;
  }, e.unstable_shouldYield = re, e.unstable_wrapCallback = function(S) {
    var P = m;
    return function() {
      var L = m;
      m = P;
      try {
        return S.apply(this, arguments);
      } finally {
        m = L;
      }
    };
  };
})(Ss);
ws.exports = Ss;
var Xc = ws.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Zc = D, xe = Xc;
function x(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Es = /* @__PURE__ */ new Set(), Wn = {};
function Ht(e, t) {
  pn(e, t), pn(e + "Capture", t);
}
function pn(e, t) {
  for (Wn[e] = t, e = 0; e < t.length; e++) Es.add(t[e]);
}
var be = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), ii = Object.prototype.hasOwnProperty, Jc = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, bu = {}, eo = {};
function qc(e) {
  return ii.call(eo, e) ? !0 : ii.call(bu, e) ? !1 : Jc.test(e) ? eo[e] = !0 : (bu[e] = !0, !1);
}
function bc(e, t, n, r) {
  if (n !== null && n.type === 0) return !1;
  switch (typeof t) {
    case "function":
    case "symbol":
      return !0;
    case "boolean":
      return r ? !1 : n !== null ? !n.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
    default:
      return !1;
  }
}
function ef(e, t, n, r) {
  if (t === null || typeof t > "u" || bc(e, t, n, r)) return !0;
  if (r) return !1;
  if (n !== null) switch (n.type) {
    case 3:
      return !t;
    case 4:
      return t === !1;
    case 5:
      return isNaN(t);
    case 6:
      return isNaN(t) || 1 > t;
  }
  return !1;
}
function fe(e, t, n, r, l, i, u) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = u;
}
var ne = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  ne[e] = new fe(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  ne[t] = new fe(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  ne[e] = new fe(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  ne[e] = new fe(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  ne[e] = new fe(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  ne[e] = new fe(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  ne[e] = new fe(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  ne[e] = new fe(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  ne[e] = new fe(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var ru = /[\-:]([a-z])/g;
function lu(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    ru,
    lu
  );
  ne[t] = new fe(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(ru, lu);
  ne[t] = new fe(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(ru, lu);
  ne[t] = new fe(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  ne[e] = new fe(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
ne.xlinkHref = new fe("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  ne[e] = new fe(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function iu(e, t, n, r) {
  var l = ne.hasOwnProperty(t) ? ne[t] : null;
  (l !== null ? l.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (ef(t, n, l, r) && (n = null), r || l === null ? qc(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : l.mustUseProperty ? e[l.propertyName] = n === null ? l.type === 3 ? !1 : "" : n : (t = l.attributeName, r = l.attributeNamespace, n === null ? e.removeAttribute(t) : (l = l.type, n = l === 3 || l === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var rt = Zc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, pr = Symbol.for("react.element"), Yt = Symbol.for("react.portal"), Xt = Symbol.for("react.fragment"), uu = Symbol.for("react.strict_mode"), ui = Symbol.for("react.profiler"), Ns = Symbol.for("react.provider"), js = Symbol.for("react.context"), ou = Symbol.for("react.forward_ref"), oi = Symbol.for("react.suspense"), si = Symbol.for("react.suspense_list"), su = Symbol.for("react.memo"), ot = Symbol.for("react.lazy"), Cs = Symbol.for("react.offscreen"), to = Symbol.iterator;
function En(e) {
  return e === null || typeof e != "object" ? null : (e = to && e[to] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Q = Object.assign, Ml;
function Tn(e) {
  if (Ml === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    Ml = t && t[1] || "";
  }
  return `
` + Ml + e;
}
var Dl = !1;
function Ol(e, t) {
  if (!e || Dl) return "";
  Dl = !0;
  var n = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    if (t) if (t = function() {
      throw Error();
    }, Object.defineProperty(t.prototype, "props", { set: function() {
      throw Error();
    } }), typeof Reflect == "object" && Reflect.construct) {
      try {
        Reflect.construct(t, []);
      } catch (f) {
        var r = f;
      }
      Reflect.construct(e, [], t);
    } else {
      try {
        t.call();
      } catch (f) {
        r = f;
      }
      e.call(t.prototype);
    }
    else {
      try {
        throw Error();
      } catch (f) {
        r = f;
      }
      e();
    }
  } catch (f) {
    if (f && r && typeof f.stack == "string") {
      for (var l = f.stack.split(`
`), i = r.stack.split(`
`), u = l.length - 1, o = i.length - 1; 1 <= u && 0 <= o && l[u] !== i[o]; ) o--;
      for (; 1 <= u && 0 <= o; u--, o--) if (l[u] !== i[o]) {
        if (u !== 1 || o !== 1)
          do
            if (u--, o--, 0 > o || l[u] !== i[o]) {
              var s = `
` + l[u].replace(" at new ", " at ");
              return e.displayName && s.includes("<anonymous>") && (s = s.replace("<anonymous>", e.displayName)), s;
            }
          while (1 <= u && 0 <= o);
        break;
      }
    }
  } finally {
    Dl = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? Tn(e) : "";
}
function tf(e) {
  switch (e.tag) {
    case 5:
      return Tn(e.type);
    case 16:
      return Tn("Lazy");
    case 13:
      return Tn("Suspense");
    case 19:
      return Tn("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = Ol(e.type, !1), e;
    case 11:
      return e = Ol(e.type.render, !1), e;
    case 1:
      return e = Ol(e.type, !0), e;
    default:
      return "";
  }
}
function ai(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case Xt:
      return "Fragment";
    case Yt:
      return "Portal";
    case ui:
      return "Profiler";
    case uu:
      return "StrictMode";
    case oi:
      return "Suspense";
    case si:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case js:
      return (e.displayName || "Context") + ".Consumer";
    case Ns:
      return (e._context.displayName || "Context") + ".Provider";
    case ou:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case su:
      return t = e.displayName || null, t !== null ? t : ai(e.type) || "Memo";
    case ot:
      t = e._payload, e = e._init;
      try {
        return ai(e(t));
      } catch {
      }
  }
  return null;
}
function nf(e) {
  var t = e.type;
  switch (e.tag) {
    case 24:
      return "Cache";
    case 9:
      return (t.displayName || "Context") + ".Consumer";
    case 10:
      return (t._context.displayName || "Context") + ".Provider";
    case 18:
      return "DehydratedFragment";
    case 11:
      return e = t.render, e = e.displayName || e.name || "", t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
    case 7:
      return "Fragment";
    case 5:
      return t;
    case 4:
      return "Portal";
    case 3:
      return "Root";
    case 6:
      return "Text";
    case 16:
      return ai(t);
    case 8:
      return t === uu ? "StrictMode" : "Mode";
    case 22:
      return "Offscreen";
    case 12:
      return "Profiler";
    case 21:
      return "Scope";
    case 13:
      return "Suspense";
    case 19:
      return "SuspenseList";
    case 25:
      return "TracingMarker";
    case 1:
    case 0:
    case 17:
    case 2:
    case 14:
    case 15:
      if (typeof t == "function") return t.displayName || t.name || null;
      if (typeof t == "string") return t;
  }
  return null;
}
function wt(e) {
  switch (typeof e) {
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return e;
    case "object":
      return e;
    default:
      return "";
  }
}
function _s(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function rf(e) {
  var t = _s(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
  if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
    var l = n.get, i = n.set;
    return Object.defineProperty(e, t, { configurable: !0, get: function() {
      return l.call(this);
    }, set: function(u) {
      r = "" + u, i.call(this, u);
    } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(u) {
      r = "" + u;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[t];
    } };
  }
}
function mr(e) {
  e._valueTracker || (e._valueTracker = rf(e));
}
function Ps(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = _s(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function Wr(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function ci(e, t) {
  var n = t.checked;
  return Q({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function no(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = wt(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function zs(e, t) {
  t = t.checked, t != null && iu(e, "checked", t, !1);
}
function fi(e, t) {
  zs(e, t);
  var n = wt(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? di(e, t.type, n) : t.hasOwnProperty("defaultValue") && di(e, t.type, wt(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function ro(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function di(e, t, n) {
  (t !== "number" || Wr(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var Rn = Array.isArray;
function on(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
    for (n = 0; n < e.length; n++) l = t.hasOwnProperty("$" + e[n].value), e[n].selected !== l && (e[n].selected = l), l && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + wt(n), t = null, l = 0; l < e.length; l++) {
      if (e[l].value === n) {
        e[l].selected = !0, r && (e[l].defaultSelected = !0);
        return;
      }
      t !== null || e[l].disabled || (t = e[l]);
    }
    t !== null && (t.selected = !0);
  }
}
function pi(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(x(91));
  return Q({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function lo(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(x(92));
      if (Rn(n)) {
        if (1 < n.length) throw Error(x(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: wt(n) };
}
function Ls(e, t) {
  var n = wt(t.value), r = wt(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function io(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function Ts(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function mi(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? Ts(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var hr, Rs = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, l) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, l);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (hr = hr || document.createElement("div"), hr.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = hr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; t.firstChild; ) e.appendChild(t.firstChild);
  }
});
function Qn(e, t) {
  if (t) {
    var n = e.firstChild;
    if (n && n === e.lastChild && n.nodeType === 3) {
      n.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var Dn = {
  animationIterationCount: !0,
  aspectRatio: !0,
  borderImageOutset: !0,
  borderImageSlice: !0,
  borderImageWidth: !0,
  boxFlex: !0,
  boxFlexGroup: !0,
  boxOrdinalGroup: !0,
  columnCount: !0,
  columns: !0,
  flex: !0,
  flexGrow: !0,
  flexPositive: !0,
  flexShrink: !0,
  flexNegative: !0,
  flexOrder: !0,
  gridArea: !0,
  gridRow: !0,
  gridRowEnd: !0,
  gridRowSpan: !0,
  gridRowStart: !0,
  gridColumn: !0,
  gridColumnEnd: !0,
  gridColumnSpan: !0,
  gridColumnStart: !0,
  fontWeight: !0,
  lineClamp: !0,
  lineHeight: !0,
  opacity: !0,
  order: !0,
  orphans: !0,
  tabSize: !0,
  widows: !0,
  zIndex: !0,
  zoom: !0,
  fillOpacity: !0,
  floodOpacity: !0,
  stopOpacity: !0,
  strokeDasharray: !0,
  strokeDashoffset: !0,
  strokeMiterlimit: !0,
  strokeOpacity: !0,
  strokeWidth: !0
}, lf = ["Webkit", "ms", "Moz", "O"];
Object.keys(Dn).forEach(function(e) {
  lf.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Dn[t] = Dn[e];
  });
});
function Is(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Dn.hasOwnProperty(e) && Dn[e] ? ("" + t).trim() : t + "px";
}
function Ms(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, l = Is(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, l) : e[n] = l;
  }
}
var uf = Q({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function hi(e, t) {
  if (t) {
    if (uf[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(x(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(x(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(x(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(x(62));
  }
}
function vi(e, t) {
  if (e.indexOf("-") === -1) return typeof t.is == "string";
  switch (e) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var yi = null;
function au(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var gi = null, sn = null, an = null;
function uo(e) {
  if (e = cr(e)) {
    if (typeof gi != "function") throw Error(x(280));
    var t = e.stateNode;
    t && (t = xl(t), gi(e.stateNode, e.type, t));
  }
}
function Ds(e) {
  sn ? an ? an.push(e) : an = [e] : sn = e;
}
function Os() {
  if (sn) {
    var e = sn, t = an;
    if (an = sn = null, uo(e), t) for (e = 0; e < t.length; e++) uo(t[e]);
  }
}
function Fs(e, t) {
  return e(t);
}
function $s() {
}
var Fl = !1;
function As(e, t, n) {
  if (Fl) return e(t, n);
  Fl = !0;
  try {
    return Fs(e, t, n);
  } finally {
    Fl = !1, (sn !== null || an !== null) && ($s(), Os());
  }
}
function Kn(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = xl(n);
  if (r === null) return null;
  n = r[t];
  e: switch (t) {
    case "onClick":
    case "onClickCapture":
    case "onDoubleClick":
    case "onDoubleClickCapture":
    case "onMouseDown":
    case "onMouseDownCapture":
    case "onMouseMove":
    case "onMouseMoveCapture":
    case "onMouseUp":
    case "onMouseUpCapture":
    case "onMouseEnter":
      (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
      break e;
    default:
      e = !1;
  }
  if (e) return null;
  if (n && typeof n != "function") throw Error(x(231, t, typeof n));
  return n;
}
var ki = !1;
if (be) try {
  var Nn = {};
  Object.defineProperty(Nn, "passive", { get: function() {
    ki = !0;
  } }), window.addEventListener("test", Nn, Nn), window.removeEventListener("test", Nn, Nn);
} catch {
  ki = !1;
}
function of(e, t, n, r, l, i, u, o, s) {
  var f = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, f);
  } catch (y) {
    this.onError(y);
  }
}
var On = !1, Qr = null, Kr = !1, xi = null, sf = { onError: function(e) {
  On = !0, Qr = e;
} };
function af(e, t, n, r, l, i, u, o, s) {
  On = !1, Qr = null, of.apply(sf, arguments);
}
function cf(e, t, n, r, l, i, u, o, s) {
  if (af.apply(this, arguments), On) {
    if (On) {
      var f = Qr;
      On = !1, Qr = null;
    } else throw Error(x(198));
    Kr || (Kr = !0, xi = f);
  }
}
function Wt(e) {
  var t = e, n = e;
  if (e.alternate) for (; t.return; ) t = t.return;
  else {
    e = t;
    do
      t = e, t.flags & 4098 && (n = t.return), e = t.return;
    while (e);
  }
  return t.tag === 3 ? n : null;
}
function Us(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function oo(e) {
  if (Wt(e) !== e) throw Error(x(188));
}
function ff(e) {
  var t = e.alternate;
  if (!t) {
    if (t = Wt(e), t === null) throw Error(x(188));
    return t !== e ? null : e;
  }
  for (var n = e, r = t; ; ) {
    var l = n.return;
    if (l === null) break;
    var i = l.alternate;
    if (i === null) {
      if (r = l.return, r !== null) {
        n = r;
        continue;
      }
      break;
    }
    if (l.child === i.child) {
      for (i = l.child; i; ) {
        if (i === n) return oo(l), e;
        if (i === r) return oo(l), t;
        i = i.sibling;
      }
      throw Error(x(188));
    }
    if (n.return !== r.return) n = l, r = i;
    else {
      for (var u = !1, o = l.child; o; ) {
        if (o === n) {
          u = !0, n = l, r = i;
          break;
        }
        if (o === r) {
          u = !0, r = l, n = i;
          break;
        }
        o = o.sibling;
      }
      if (!u) {
        for (o = i.child; o; ) {
          if (o === n) {
            u = !0, n = i, r = l;
            break;
          }
          if (o === r) {
            u = !0, r = i, n = l;
            break;
          }
          o = o.sibling;
        }
        if (!u) throw Error(x(189));
      }
    }
    if (n.alternate !== r) throw Error(x(190));
  }
  if (n.tag !== 3) throw Error(x(188));
  return n.stateNode.current === n ? e : t;
}
function Vs(e) {
  return e = ff(e), e !== null ? Bs(e) : null;
}
function Bs(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = Bs(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var Hs = xe.unstable_scheduleCallback, so = xe.unstable_cancelCallback, df = xe.unstable_shouldYield, pf = xe.unstable_requestPaint, Y = xe.unstable_now, mf = xe.unstable_getCurrentPriorityLevel, cu = xe.unstable_ImmediatePriority, Ws = xe.unstable_UserBlockingPriority, Gr = xe.unstable_NormalPriority, hf = xe.unstable_LowPriority, Qs = xe.unstable_IdlePriority, vl = null, Be = null;
function vf(e) {
  if (Be && typeof Be.onCommitFiberRoot == "function") try {
    Be.onCommitFiberRoot(vl, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var Ie = Math.clz32 ? Math.clz32 : kf, yf = Math.log, gf = Math.LN2;
function kf(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (yf(e) / gf | 0) | 0;
}
var vr = 64, yr = 4194304;
function In(e) {
  switch (e & -e) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 4:
      return 4;
    case 8:
      return 8;
    case 16:
      return 16;
    case 32:
      return 32;
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return e & 4194240;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return e & 130023424;
    case 134217728:
      return 134217728;
    case 268435456:
      return 268435456;
    case 536870912:
      return 536870912;
    case 1073741824:
      return 1073741824;
    default:
      return e;
  }
}
function Yr(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, l = e.suspendedLanes, i = e.pingedLanes, u = n & 268435455;
  if (u !== 0) {
    var o = u & ~l;
    o !== 0 ? r = In(o) : (i &= u, i !== 0 && (r = In(i)));
  } else u = n & ~l, u !== 0 ? r = In(u) : i !== 0 && (r = In(i));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & l) && (l = r & -r, i = t & -t, l >= i || l === 16 && (i & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - Ie(t), l = 1 << n, r |= e[n], t &= ~l;
  return r;
}
function xf(e, t) {
  switch (e) {
    case 1:
    case 2:
    case 4:
      return t + 250;
    case 8:
    case 16:
    case 32:
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return t + 5e3;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return -1;
    case 134217728:
    case 268435456:
    case 536870912:
    case 1073741824:
      return -1;
    default:
      return -1;
  }
}
function wf(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, i = e.pendingLanes; 0 < i; ) {
    var u = 31 - Ie(i), o = 1 << u, s = l[u];
    s === -1 ? (!(o & n) || o & r) && (l[u] = xf(o, t)) : s <= t && (e.expiredLanes |= o), i &= ~o;
  }
}
function wi(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function Ks() {
  var e = vr;
  return vr <<= 1, !(vr & 4194240) && (vr = 64), e;
}
function $l(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function sr(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - Ie(t), e[t] = n;
}
function Sf(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var l = 31 - Ie(n), i = 1 << l;
    t[l] = 0, r[l] = -1, e[l] = -1, n &= ~i;
  }
}
function fu(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - Ie(n), l = 1 << r;
    l & t | e[r] & t && (e[r] |= t), n &= ~l;
  }
}
var O = 0;
function Gs(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var Ys, du, Xs, Zs, Js, Si = !1, gr = [], pt = null, mt = null, ht = null, Gn = /* @__PURE__ */ new Map(), Yn = /* @__PURE__ */ new Map(), at = [], Ef = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function ao(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      pt = null;
      break;
    case "dragenter":
    case "dragleave":
      mt = null;
      break;
    case "mouseover":
    case "mouseout":
      ht = null;
      break;
    case "pointerover":
    case "pointerout":
      Gn.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Yn.delete(t.pointerId);
  }
}
function jn(e, t, n, r, l, i) {
  return e === null || e.nativeEvent !== i ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: i, targetContainers: [l] }, t !== null && (t = cr(t), t !== null && du(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, l !== null && t.indexOf(l) === -1 && t.push(l), e);
}
function Nf(e, t, n, r, l) {
  switch (t) {
    case "focusin":
      return pt = jn(pt, e, t, n, r, l), !0;
    case "dragenter":
      return mt = jn(mt, e, t, n, r, l), !0;
    case "mouseover":
      return ht = jn(ht, e, t, n, r, l), !0;
    case "pointerover":
      var i = l.pointerId;
      return Gn.set(i, jn(Gn.get(i) || null, e, t, n, r, l)), !0;
    case "gotpointercapture":
      return i = l.pointerId, Yn.set(i, jn(Yn.get(i) || null, e, t, n, r, l)), !0;
  }
  return !1;
}
function qs(e) {
  var t = It(e.target);
  if (t !== null) {
    var n = Wt(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = Us(n), t !== null) {
          e.blockedOn = t, Js(e.priority, function() {
            Xs(n);
          });
          return;
        }
      } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
        e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
        return;
      }
    }
  }
  e.blockedOn = null;
}
function Ir(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = Ei(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      yi = r, n.target.dispatchEvent(r), yi = null;
    } else return t = cr(n), t !== null && du(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function co(e, t, n) {
  Ir(e) && n.delete(t);
}
function jf() {
  Si = !1, pt !== null && Ir(pt) && (pt = null), mt !== null && Ir(mt) && (mt = null), ht !== null && Ir(ht) && (ht = null), Gn.forEach(co), Yn.forEach(co);
}
function Cn(e, t) {
  e.blockedOn === t && (e.blockedOn = null, Si || (Si = !0, xe.unstable_scheduleCallback(xe.unstable_NormalPriority, jf)));
}
function Xn(e) {
  function t(l) {
    return Cn(l, e);
  }
  if (0 < gr.length) {
    Cn(gr[0], e);
    for (var n = 1; n < gr.length; n++) {
      var r = gr[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (pt !== null && Cn(pt, e), mt !== null && Cn(mt, e), ht !== null && Cn(ht, e), Gn.forEach(t), Yn.forEach(t), n = 0; n < at.length; n++) r = at[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < at.length && (n = at[0], n.blockedOn === null); ) qs(n), n.blockedOn === null && at.shift();
}
var cn = rt.ReactCurrentBatchConfig, Xr = !0;
function Cf(e, t, n, r) {
  var l = O, i = cn.transition;
  cn.transition = null;
  try {
    O = 1, pu(e, t, n, r);
  } finally {
    O = l, cn.transition = i;
  }
}
function _f(e, t, n, r) {
  var l = O, i = cn.transition;
  cn.transition = null;
  try {
    O = 4, pu(e, t, n, r);
  } finally {
    O = l, cn.transition = i;
  }
}
function pu(e, t, n, r) {
  if (Xr) {
    var l = Ei(e, t, n, r);
    if (l === null) Yl(e, t, r, Zr, n), ao(e, r);
    else if (Nf(l, e, t, n, r)) r.stopPropagation();
    else if (ao(e, r), t & 4 && -1 < Ef.indexOf(e)) {
      for (; l !== null; ) {
        var i = cr(l);
        if (i !== null && Ys(i), i = Ei(e, t, n, r), i === null && Yl(e, t, r, Zr, n), i === l) break;
        l = i;
      }
      l !== null && r.stopPropagation();
    } else Yl(e, t, r, null, n);
  }
}
var Zr = null;
function Ei(e, t, n, r) {
  if (Zr = null, e = au(r), e = It(e), e !== null) if (t = Wt(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = Us(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return Zr = e, null;
}
function bs(e) {
  switch (e) {
    case "cancel":
    case "click":
    case "close":
    case "contextmenu":
    case "copy":
    case "cut":
    case "auxclick":
    case "dblclick":
    case "dragend":
    case "dragstart":
    case "drop":
    case "focusin":
    case "focusout":
    case "input":
    case "invalid":
    case "keydown":
    case "keypress":
    case "keyup":
    case "mousedown":
    case "mouseup":
    case "paste":
    case "pause":
    case "play":
    case "pointercancel":
    case "pointerdown":
    case "pointerup":
    case "ratechange":
    case "reset":
    case "resize":
    case "seeked":
    case "submit":
    case "touchcancel":
    case "touchend":
    case "touchstart":
    case "volumechange":
    case "change":
    case "selectionchange":
    case "textInput":
    case "compositionstart":
    case "compositionend":
    case "compositionupdate":
    case "beforeblur":
    case "afterblur":
    case "beforeinput":
    case "blur":
    case "fullscreenchange":
    case "focus":
    case "hashchange":
    case "popstate":
    case "select":
    case "selectstart":
      return 1;
    case "drag":
    case "dragenter":
    case "dragexit":
    case "dragleave":
    case "dragover":
    case "mousemove":
    case "mouseout":
    case "mouseover":
    case "pointermove":
    case "pointerout":
    case "pointerover":
    case "scroll":
    case "toggle":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 4;
    case "message":
      switch (mf()) {
        case cu:
          return 1;
        case Ws:
          return 4;
        case Gr:
        case hf:
          return 16;
        case Qs:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var ft = null, mu = null, Mr = null;
function ea() {
  if (Mr) return Mr;
  var e, t = mu, n = t.length, r, l = "value" in ft ? ft.value : ft.textContent, i = l.length;
  for (e = 0; e < n && t[e] === l[e]; e++) ;
  var u = n - e;
  for (r = 1; r <= u && t[n - r] === l[i - r]; r++) ;
  return Mr = l.slice(e, 1 < r ? 1 - r : void 0);
}
function Dr(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function kr() {
  return !0;
}
function fo() {
  return !1;
}
function Se(e) {
  function t(n, r, l, i, u) {
    this._reactName = n, this._targetInst = l, this.type = r, this.nativeEvent = i, this.target = u, this.currentTarget = null;
    for (var o in e) e.hasOwnProperty(o) && (n = e[o], this[o] = n ? n(i) : i[o]);
    return this.isDefaultPrevented = (i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1) ? kr : fo, this.isPropagationStopped = fo, this;
  }
  return Q(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = kr);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = kr);
  }, persist: function() {
  }, isPersistent: kr }), t;
}
var wn = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, hu = Se(wn), ar = Q({}, wn, { view: 0, detail: 0 }), Pf = Se(ar), Al, Ul, _n, yl = Q({}, ar, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: vu, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== _n && (_n && e.type === "mousemove" ? (Al = e.screenX - _n.screenX, Ul = e.screenY - _n.screenY) : Ul = Al = 0, _n = e), Al);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : Ul;
} }), po = Se(yl), zf = Q({}, yl, { dataTransfer: 0 }), Lf = Se(zf), Tf = Q({}, ar, { relatedTarget: 0 }), Vl = Se(Tf), Rf = Q({}, wn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), If = Se(Rf), Mf = Q({}, wn, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), Df = Se(Mf), Of = Q({}, wn, { data: 0 }), mo = Se(Of), Ff = {
  Esc: "Escape",
  Spacebar: " ",
  Left: "ArrowLeft",
  Up: "ArrowUp",
  Right: "ArrowRight",
  Down: "ArrowDown",
  Del: "Delete",
  Win: "OS",
  Menu: "ContextMenu",
  Apps: "ContextMenu",
  Scroll: "ScrollLock",
  MozPrintableKey: "Unidentified"
}, $f = {
  8: "Backspace",
  9: "Tab",
  12: "Clear",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  19: "Pause",
  20: "CapsLock",
  27: "Escape",
  32: " ",
  33: "PageUp",
  34: "PageDown",
  35: "End",
  36: "Home",
  37: "ArrowLeft",
  38: "ArrowUp",
  39: "ArrowRight",
  40: "ArrowDown",
  45: "Insert",
  46: "Delete",
  112: "F1",
  113: "F2",
  114: "F3",
  115: "F4",
  116: "F5",
  117: "F6",
  118: "F7",
  119: "F8",
  120: "F9",
  121: "F10",
  122: "F11",
  123: "F12",
  144: "NumLock",
  145: "ScrollLock",
  224: "Meta"
}, Af = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function Uf(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = Af[e]) ? !!t[e] : !1;
}
function vu() {
  return Uf;
}
var Vf = Q({}, ar, { key: function(e) {
  if (e.key) {
    var t = Ff[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Dr(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? $f[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: vu, charCode: function(e) {
  return e.type === "keypress" ? Dr(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Dr(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), Bf = Se(Vf), Hf = Q({}, yl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), ho = Se(Hf), Wf = Q({}, ar, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: vu }), Qf = Se(Wf), Kf = Q({}, wn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Gf = Se(Kf), Yf = Q({}, yl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), Xf = Se(Yf), Zf = [9, 13, 27, 32], yu = be && "CompositionEvent" in window, Fn = null;
be && "documentMode" in document && (Fn = document.documentMode);
var Jf = be && "TextEvent" in window && !Fn, ta = be && (!yu || Fn && 8 < Fn && 11 >= Fn), vo = " ", yo = !1;
function na(e, t) {
  switch (e) {
    case "keyup":
      return Zf.indexOf(t.keyCode) !== -1;
    case "keydown":
      return t.keyCode !== 229;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function ra(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var Zt = !1;
function qf(e, t) {
  switch (e) {
    case "compositionend":
      return ra(t);
    case "keypress":
      return t.which !== 32 ? null : (yo = !0, vo);
    case "textInput":
      return e = t.data, e === vo && yo ? null : e;
    default:
      return null;
  }
}
function bf(e, t) {
  if (Zt) return e === "compositionend" || !yu && na(e, t) ? (e = ea(), Mr = mu = ft = null, Zt = !1, e) : null;
  switch (e) {
    case "paste":
      return null;
    case "keypress":
      if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
        if (t.char && 1 < t.char.length) return t.char;
        if (t.which) return String.fromCharCode(t.which);
      }
      return null;
    case "compositionend":
      return ta && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var ed = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function go(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!ed[e.type] : t === "textarea";
}
function la(e, t, n, r) {
  Ds(r), t = Jr(t, "onChange"), 0 < t.length && (n = new hu("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var $n = null, Zn = null;
function td(e) {
  ha(e, 0);
}
function gl(e) {
  var t = bt(e);
  if (Ps(t)) return e;
}
function nd(e, t) {
  if (e === "change") return t;
}
var ia = !1;
if (be) {
  var Bl;
  if (be) {
    var Hl = "oninput" in document;
    if (!Hl) {
      var ko = document.createElement("div");
      ko.setAttribute("oninput", "return;"), Hl = typeof ko.oninput == "function";
    }
    Bl = Hl;
  } else Bl = !1;
  ia = Bl && (!document.documentMode || 9 < document.documentMode);
}
function xo() {
  $n && ($n.detachEvent("onpropertychange", ua), Zn = $n = null);
}
function ua(e) {
  if (e.propertyName === "value" && gl(Zn)) {
    var t = [];
    la(t, Zn, e, au(e)), As(td, t);
  }
}
function rd(e, t, n) {
  e === "focusin" ? (xo(), $n = t, Zn = n, $n.attachEvent("onpropertychange", ua)) : e === "focusout" && xo();
}
function ld(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return gl(Zn);
}
function id(e, t) {
  if (e === "click") return gl(t);
}
function ud(e, t) {
  if (e === "input" || e === "change") return gl(t);
}
function od(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var De = typeof Object.is == "function" ? Object.is : od;
function Jn(e, t) {
  if (De(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var l = n[r];
    if (!ii.call(t, l) || !De(e[l], t[l])) return !1;
  }
  return !0;
}
function wo(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function So(e, t) {
  var n = wo(e);
  e = 0;
  for (var r; n; ) {
    if (n.nodeType === 3) {
      if (r = e + n.textContent.length, e <= t && r >= t) return { node: n, offset: t - e };
      e = r;
    }
    e: {
      for (; n; ) {
        if (n.nextSibling) {
          n = n.nextSibling;
          break e;
        }
        n = n.parentNode;
      }
      n = void 0;
    }
    n = wo(n);
  }
}
function oa(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? oa(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function sa() {
  for (var e = window, t = Wr(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = Wr(e.document);
  }
  return t;
}
function gu(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function sd(e) {
  var t = sa(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && oa(n.ownerDocument.documentElement, n)) {
    if (r !== null && gu(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var l = n.textContent.length, i = Math.min(r.start, l);
        r = r.end === void 0 ? i : Math.min(r.end, l), !e.extend && i > r && (l = r, r = i, i = l), l = So(n, i);
        var u = So(
          n,
          r
        );
        l && u && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== u.node || e.focusOffset !== u.offset) && (t = t.createRange(), t.setStart(l.node, l.offset), e.removeAllRanges(), i > r ? (e.addRange(t), e.extend(u.node, u.offset)) : (t.setEnd(u.node, u.offset), e.addRange(t)));
      }
    }
    for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var ad = be && "documentMode" in document && 11 >= document.documentMode, Jt = null, Ni = null, An = null, ji = !1;
function Eo(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  ji || Jt == null || Jt !== Wr(r) || (r = Jt, "selectionStart" in r && gu(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), An && Jn(An, r) || (An = r, r = Jr(Ni, "onSelect"), 0 < r.length && (t = new hu("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = Jt)));
}
function xr(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var qt = { animationend: xr("Animation", "AnimationEnd"), animationiteration: xr("Animation", "AnimationIteration"), animationstart: xr("Animation", "AnimationStart"), transitionend: xr("Transition", "TransitionEnd") }, Wl = {}, aa = {};
be && (aa = document.createElement("div").style, "AnimationEvent" in window || (delete qt.animationend.animation, delete qt.animationiteration.animation, delete qt.animationstart.animation), "TransitionEvent" in window || delete qt.transitionend.transition);
function kl(e) {
  if (Wl[e]) return Wl[e];
  if (!qt[e]) return e;
  var t = qt[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in aa) return Wl[e] = t[n];
  return e;
}
var ca = kl("animationend"), fa = kl("animationiteration"), da = kl("animationstart"), pa = kl("transitionend"), ma = /* @__PURE__ */ new Map(), No = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function Et(e, t) {
  ma.set(e, t), Ht(t, [e]);
}
for (var Ql = 0; Ql < No.length; Ql++) {
  var Kl = No[Ql], cd = Kl.toLowerCase(), fd = Kl[0].toUpperCase() + Kl.slice(1);
  Et(cd, "on" + fd);
}
Et(ca, "onAnimationEnd");
Et(fa, "onAnimationIteration");
Et(da, "onAnimationStart");
Et("dblclick", "onDoubleClick");
Et("focusin", "onFocus");
Et("focusout", "onBlur");
Et(pa, "onTransitionEnd");
pn("onMouseEnter", ["mouseout", "mouseover"]);
pn("onMouseLeave", ["mouseout", "mouseover"]);
pn("onPointerEnter", ["pointerout", "pointerover"]);
pn("onPointerLeave", ["pointerout", "pointerover"]);
Ht("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Ht("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Ht("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Ht("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Ht("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Ht("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var Mn = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), dd = new Set("cancel close invalid load scroll toggle".split(" ").concat(Mn));
function jo(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, cf(r, t, void 0, e), e.currentTarget = null;
}
function ha(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], l = r.event;
    r = r.listeners;
    e: {
      var i = void 0;
      if (t) for (var u = r.length - 1; 0 <= u; u--) {
        var o = r[u], s = o.instance, f = o.currentTarget;
        if (o = o.listener, s !== i && l.isPropagationStopped()) break e;
        jo(l, o, f), i = s;
      }
      else for (u = 0; u < r.length; u++) {
        if (o = r[u], s = o.instance, f = o.currentTarget, o = o.listener, s !== i && l.isPropagationStopped()) break e;
        jo(l, o, f), i = s;
      }
    }
  }
  if (Kr) throw e = xi, Kr = !1, xi = null, e;
}
function U(e, t) {
  var n = t[Li];
  n === void 0 && (n = t[Li] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (va(t, e, 2, !1), n.add(r));
}
function Gl(e, t, n) {
  var r = 0;
  t && (r |= 4), va(n, e, r, t);
}
var wr = "_reactListening" + Math.random().toString(36).slice(2);
function qn(e) {
  if (!e[wr]) {
    e[wr] = !0, Es.forEach(function(n) {
      n !== "selectionchange" && (dd.has(n) || Gl(n, !1, e), Gl(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[wr] || (t[wr] = !0, Gl("selectionchange", !1, t));
  }
}
function va(e, t, n, r) {
  switch (bs(t)) {
    case 1:
      var l = Cf;
      break;
    case 4:
      l = _f;
      break;
    default:
      l = pu;
  }
  n = l.bind(null, t, n, e), l = void 0, !ki || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: l }) : e.addEventListener(t, n, !0) : l !== void 0 ? e.addEventListener(t, n, { passive: l }) : e.addEventListener(t, n, !1);
}
function Yl(e, t, n, r, l) {
  var i = r;
  if (!(t & 1) && !(t & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var u = r.tag;
    if (u === 3 || u === 4) {
      var o = r.stateNode.containerInfo;
      if (o === l || o.nodeType === 8 && o.parentNode === l) break;
      if (u === 4) for (u = r.return; u !== null; ) {
        var s = u.tag;
        if ((s === 3 || s === 4) && (s = u.stateNode.containerInfo, s === l || s.nodeType === 8 && s.parentNode === l)) return;
        u = u.return;
      }
      for (; o !== null; ) {
        if (u = It(o), u === null) return;
        if (s = u.tag, s === 5 || s === 6) {
          r = i = u;
          continue e;
        }
        o = o.parentNode;
      }
    }
    r = r.return;
  }
  As(function() {
    var f = i, y = au(n), h = [];
    e: {
      var m = ma.get(e);
      if (m !== void 0) {
        var g = hu, v = e;
        switch (e) {
          case "keypress":
            if (Dr(n) === 0) break e;
          case "keydown":
          case "keyup":
            g = Bf;
            break;
          case "focusin":
            v = "focus", g = Vl;
            break;
          case "focusout":
            v = "blur", g = Vl;
            break;
          case "beforeblur":
          case "afterblur":
            g = Vl;
            break;
          case "click":
            if (n.button === 2) break e;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            g = po;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            g = Lf;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            g = Qf;
            break;
          case ca:
          case fa:
          case da:
            g = If;
            break;
          case pa:
            g = Gf;
            break;
          case "scroll":
            g = Pf;
            break;
          case "wheel":
            g = Xf;
            break;
          case "copy":
          case "cut":
          case "paste":
            g = Df;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            g = ho;
        }
        var w = (t & 4) !== 0, T = !w && e === "scroll", d = w ? m !== null ? m + "Capture" : null : m;
        w = [];
        for (var c = f, p; c !== null; ) {
          p = c;
          var k = p.stateNode;
          if (p.tag === 5 && k !== null && (p = k, d !== null && (k = Kn(c, d), k != null && w.push(bn(c, k, p)))), T) break;
          c = c.return;
        }
        0 < w.length && (m = new g(m, v, null, n, y), h.push({ event: m, listeners: w }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (m = e === "mouseover" || e === "pointerover", g = e === "mouseout" || e === "pointerout", m && n !== yi && (v = n.relatedTarget || n.fromElement) && (It(v) || v[et])) break e;
        if ((g || m) && (m = y.window === y ? y : (m = y.ownerDocument) ? m.defaultView || m.parentWindow : window, g ? (v = n.relatedTarget || n.toElement, g = f, v = v ? It(v) : null, v !== null && (T = Wt(v), v !== T || v.tag !== 5 && v.tag !== 6) && (v = null)) : (g = null, v = f), g !== v)) {
          if (w = po, k = "onMouseLeave", d = "onMouseEnter", c = "mouse", (e === "pointerout" || e === "pointerover") && (w = ho, k = "onPointerLeave", d = "onPointerEnter", c = "pointer"), T = g == null ? m : bt(g), p = v == null ? m : bt(v), m = new w(k, c + "leave", g, n, y), m.target = T, m.relatedTarget = p, k = null, It(y) === f && (w = new w(d, c + "enter", v, n, y), w.target = p, w.relatedTarget = T, k = w), T = k, g && v) t: {
            for (w = g, d = v, c = 0, p = w; p; p = Gt(p)) c++;
            for (p = 0, k = d; k; k = Gt(k)) p++;
            for (; 0 < c - p; ) w = Gt(w), c--;
            for (; 0 < p - c; ) d = Gt(d), p--;
            for (; c--; ) {
              if (w === d || d !== null && w === d.alternate) break t;
              w = Gt(w), d = Gt(d);
            }
            w = null;
          }
          else w = null;
          g !== null && Co(h, m, g, w, !1), v !== null && T !== null && Co(h, T, v, w, !0);
        }
      }
      e: {
        if (m = f ? bt(f) : window, g = m.nodeName && m.nodeName.toLowerCase(), g === "select" || g === "input" && m.type === "file") var E = nd;
        else if (go(m)) if (ia) E = ud;
        else {
          E = ld;
          var j = rd;
        }
        else (g = m.nodeName) && g.toLowerCase() === "input" && (m.type === "checkbox" || m.type === "radio") && (E = id);
        if (E && (E = E(e, f))) {
          la(h, E, n, y);
          break e;
        }
        j && j(e, m, f), e === "focusout" && (j = m._wrapperState) && j.controlled && m.type === "number" && di(m, "number", m.value);
      }
      switch (j = f ? bt(f) : window, e) {
        case "focusin":
          (go(j) || j.contentEditable === "true") && (Jt = j, Ni = f, An = null);
          break;
        case "focusout":
          An = Ni = Jt = null;
          break;
        case "mousedown":
          ji = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          ji = !1, Eo(h, n, y);
          break;
        case "selectionchange":
          if (ad) break;
        case "keydown":
        case "keyup":
          Eo(h, n, y);
      }
      var C;
      if (yu) e: {
        switch (e) {
          case "compositionstart":
            var _ = "onCompositionStart";
            break e;
          case "compositionend":
            _ = "onCompositionEnd";
            break e;
          case "compositionupdate":
            _ = "onCompositionUpdate";
            break e;
        }
        _ = void 0;
      }
      else Zt ? na(e, n) && (_ = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (_ = "onCompositionStart");
      _ && (ta && n.locale !== "ko" && (Zt || _ !== "onCompositionStart" ? _ === "onCompositionEnd" && Zt && (C = ea()) : (ft = y, mu = "value" in ft ? ft.value : ft.textContent, Zt = !0)), j = Jr(f, _), 0 < j.length && (_ = new mo(_, e, null, n, y), h.push({ event: _, listeners: j }), C ? _.data = C : (C = ra(n), C !== null && (_.data = C)))), (C = Jf ? qf(e, n) : bf(e, n)) && (f = Jr(f, "onBeforeInput"), 0 < f.length && (y = new mo("onBeforeInput", "beforeinput", null, n, y), h.push({ event: y, listeners: f }), y.data = C));
    }
    ha(h, t);
  });
}
function bn(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function Jr(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var l = e, i = l.stateNode;
    l.tag === 5 && i !== null && (l = i, i = Kn(e, n), i != null && r.unshift(bn(e, i, l)), i = Kn(e, t), i != null && r.push(bn(e, i, l))), e = e.return;
  }
  return r;
}
function Gt(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function Co(e, t, n, r, l) {
  for (var i = t._reactName, u = []; n !== null && n !== r; ) {
    var o = n, s = o.alternate, f = o.stateNode;
    if (s !== null && s === r) break;
    o.tag === 5 && f !== null && (o = f, l ? (s = Kn(n, i), s != null && u.unshift(bn(n, s, o))) : l || (s = Kn(n, i), s != null && u.push(bn(n, s, o)))), n = n.return;
  }
  u.length !== 0 && e.push({ event: t, listeners: u });
}
var pd = /\r\n?/g, md = /\u0000|\uFFFD/g;
function _o(e) {
  return (typeof e == "string" ? e : "" + e).replace(pd, `
`).replace(md, "");
}
function Sr(e, t, n) {
  if (t = _o(t), _o(e) !== t && n) throw Error(x(425));
}
function qr() {
}
var Ci = null, _i = null;
function Pi(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var zi = typeof setTimeout == "function" ? setTimeout : void 0, hd = typeof clearTimeout == "function" ? clearTimeout : void 0, Po = typeof Promise == "function" ? Promise : void 0, vd = typeof queueMicrotask == "function" ? queueMicrotask : typeof Po < "u" ? function(e) {
  return Po.resolve(null).then(e).catch(yd);
} : zi;
function yd(e) {
  setTimeout(function() {
    throw e;
  });
}
function Xl(e, t) {
  var n = t, r = 0;
  do {
    var l = n.nextSibling;
    if (e.removeChild(n), l && l.nodeType === 8) if (n = l.data, n === "/$") {
      if (r === 0) {
        e.removeChild(l), Xn(t);
        return;
      }
      r--;
    } else n !== "$" && n !== "$?" && n !== "$!" || r++;
    n = l;
  } while (n);
  Xn(t);
}
function vt(e) {
  for (; e != null; e = e.nextSibling) {
    var t = e.nodeType;
    if (t === 1 || t === 3) break;
    if (t === 8) {
      if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
      if (t === "/$") return null;
    }
  }
  return e;
}
function zo(e) {
  e = e.previousSibling;
  for (var t = 0; e; ) {
    if (e.nodeType === 8) {
      var n = e.data;
      if (n === "$" || n === "$!" || n === "$?") {
        if (t === 0) return e;
        t--;
      } else n === "/$" && t++;
    }
    e = e.previousSibling;
  }
  return null;
}
var Sn = Math.random().toString(36).slice(2), Ve = "__reactFiber$" + Sn, er = "__reactProps$" + Sn, et = "__reactContainer$" + Sn, Li = "__reactEvents$" + Sn, gd = "__reactListeners$" + Sn, kd = "__reactHandles$" + Sn;
function It(e) {
  var t = e[Ve];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[et] || n[Ve]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = zo(e); e !== null; ) {
        if (n = e[Ve]) return n;
        e = zo(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function cr(e) {
  return e = e[Ve] || e[et], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function bt(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(x(33));
}
function xl(e) {
  return e[er] || null;
}
var Ti = [], en = -1;
function Nt(e) {
  return { current: e };
}
function V(e) {
  0 > en || (e.current = Ti[en], Ti[en] = null, en--);
}
function A(e, t) {
  en++, Ti[en] = e.current, e.current = t;
}
var St = {}, oe = Nt(St), me = Nt(!1), $t = St;
function mn(e, t) {
  var n = e.type.contextTypes;
  if (!n) return St;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var l = {}, i;
  for (i in n) l[i] = t[i];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = l), l;
}
function he(e) {
  return e = e.childContextTypes, e != null;
}
function br() {
  V(me), V(oe);
}
function Lo(e, t, n) {
  if (oe.current !== St) throw Error(x(168));
  A(oe, t), A(me, n);
}
function ya(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var l in r) if (!(l in t)) throw Error(x(108, nf(e) || "Unknown", l));
  return Q({}, n, r);
}
function el(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || St, $t = oe.current, A(oe, e), A(me, me.current), !0;
}
function To(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(x(169));
  n ? (e = ya(e, t, $t), r.__reactInternalMemoizedMergedChildContext = e, V(me), V(oe), A(oe, e)) : V(me), A(me, n);
}
var Xe = null, wl = !1, Zl = !1;
function ga(e) {
  Xe === null ? Xe = [e] : Xe.push(e);
}
function xd(e) {
  wl = !0, ga(e);
}
function jt() {
  if (!Zl && Xe !== null) {
    Zl = !0;
    var e = 0, t = O;
    try {
      var n = Xe;
      for (O = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      Xe = null, wl = !1;
    } catch (l) {
      throw Xe !== null && (Xe = Xe.slice(e + 1)), Hs(cu, jt), l;
    } finally {
      O = t, Zl = !1;
    }
  }
  return null;
}
var tn = [], nn = 0, tl = null, nl = 0, Ee = [], Ne = 0, At = null, Ze = 1, Je = "";
function Tt(e, t) {
  tn[nn++] = nl, tn[nn++] = tl, tl = e, nl = t;
}
function ka(e, t, n) {
  Ee[Ne++] = Ze, Ee[Ne++] = Je, Ee[Ne++] = At, At = e;
  var r = Ze;
  e = Je;
  var l = 32 - Ie(r) - 1;
  r &= ~(1 << l), n += 1;
  var i = 32 - Ie(t) + l;
  if (30 < i) {
    var u = l - l % 5;
    i = (r & (1 << u) - 1).toString(32), r >>= u, l -= u, Ze = 1 << 32 - Ie(t) + l | n << l | r, Je = i + e;
  } else Ze = 1 << i | n << l | r, Je = e;
}
function ku(e) {
  e.return !== null && (Tt(e, 1), ka(e, 1, 0));
}
function xu(e) {
  for (; e === tl; ) tl = tn[--nn], tn[nn] = null, nl = tn[--nn], tn[nn] = null;
  for (; e === At; ) At = Ee[--Ne], Ee[Ne] = null, Je = Ee[--Ne], Ee[Ne] = null, Ze = Ee[--Ne], Ee[Ne] = null;
}
var ke = null, ge = null, B = !1, Re = null;
function xa(e, t) {
  var n = je(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function Ro(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, ke = e, ge = vt(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, ke = e, ge = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = At !== null ? { id: Ze, overflow: Je } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = je(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, ke = e, ge = null, !0) : !1;
    default:
      return !1;
  }
}
function Ri(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function Ii(e) {
  if (B) {
    var t = ge;
    if (t) {
      var n = t;
      if (!Ro(e, t)) {
        if (Ri(e)) throw Error(x(418));
        t = vt(n.nextSibling);
        var r = ke;
        t && Ro(e, t) ? xa(r, n) : (e.flags = e.flags & -4097 | 2, B = !1, ke = e);
      }
    } else {
      if (Ri(e)) throw Error(x(418));
      e.flags = e.flags & -4097 | 2, B = !1, ke = e;
    }
  }
}
function Io(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  ke = e;
}
function Er(e) {
  if (e !== ke) return !1;
  if (!B) return Io(e), B = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Pi(e.type, e.memoizedProps)), t && (t = ge)) {
    if (Ri(e)) throw wa(), Error(x(418));
    for (; t; ) xa(e, t), t = vt(t.nextSibling);
  }
  if (Io(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(x(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              ge = vt(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      ge = null;
    }
  } else ge = ke ? vt(e.stateNode.nextSibling) : null;
  return !0;
}
function wa() {
  for (var e = ge; e; ) e = vt(e.nextSibling);
}
function hn() {
  ge = ke = null, B = !1;
}
function wu(e) {
  Re === null ? Re = [e] : Re.push(e);
}
var wd = rt.ReactCurrentBatchConfig;
function Pn(e, t, n) {
  if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (n._owner) {
      if (n = n._owner, n) {
        if (n.tag !== 1) throw Error(x(309));
        var r = n.stateNode;
      }
      if (!r) throw Error(x(147, e));
      var l = r, i = "" + e;
      return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === i ? t.ref : (t = function(u) {
        var o = l.refs;
        u === null ? delete o[i] : o[i] = u;
      }, t._stringRef = i, t);
    }
    if (typeof e != "string") throw Error(x(284));
    if (!n._owner) throw Error(x(290, e));
  }
  return e;
}
function Nr(e, t) {
  throw e = Object.prototype.toString.call(t), Error(x(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function Mo(e) {
  var t = e._init;
  return t(e._payload);
}
function Sa(e) {
  function t(d, c) {
    if (e) {
      var p = d.deletions;
      p === null ? (d.deletions = [c], d.flags |= 16) : p.push(c);
    }
  }
  function n(d, c) {
    if (!e) return null;
    for (; c !== null; ) t(d, c), c = c.sibling;
    return null;
  }
  function r(d, c) {
    for (d = /* @__PURE__ */ new Map(); c !== null; ) c.key !== null ? d.set(c.key, c) : d.set(c.index, c), c = c.sibling;
    return d;
  }
  function l(d, c) {
    return d = xt(d, c), d.index = 0, d.sibling = null, d;
  }
  function i(d, c, p) {
    return d.index = p, e ? (p = d.alternate, p !== null ? (p = p.index, p < c ? (d.flags |= 2, c) : p) : (d.flags |= 2, c)) : (d.flags |= 1048576, c);
  }
  function u(d) {
    return e && d.alternate === null && (d.flags |= 2), d;
  }
  function o(d, c, p, k) {
    return c === null || c.tag !== 6 ? (c = ri(p, d.mode, k), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function s(d, c, p, k) {
    var E = p.type;
    return E === Xt ? y(d, c, p.props.children, k, p.key) : c !== null && (c.elementType === E || typeof E == "object" && E !== null && E.$$typeof === ot && Mo(E) === c.type) ? (k = l(c, p.props), k.ref = Pn(d, c, p), k.return = d, k) : (k = Br(p.type, p.key, p.props, null, d.mode, k), k.ref = Pn(d, c, p), k.return = d, k);
  }
  function f(d, c, p, k) {
    return c === null || c.tag !== 4 || c.stateNode.containerInfo !== p.containerInfo || c.stateNode.implementation !== p.implementation ? (c = li(p, d.mode, k), c.return = d, c) : (c = l(c, p.children || []), c.return = d, c);
  }
  function y(d, c, p, k, E) {
    return c === null || c.tag !== 7 ? (c = Ft(p, d.mode, k, E), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function h(d, c, p) {
    if (typeof c == "string" && c !== "" || typeof c == "number") return c = ri("" + c, d.mode, p), c.return = d, c;
    if (typeof c == "object" && c !== null) {
      switch (c.$$typeof) {
        case pr:
          return p = Br(c.type, c.key, c.props, null, d.mode, p), p.ref = Pn(d, null, c), p.return = d, p;
        case Yt:
          return c = li(c, d.mode, p), c.return = d, c;
        case ot:
          var k = c._init;
          return h(d, k(c._payload), p);
      }
      if (Rn(c) || En(c)) return c = Ft(c, d.mode, p, null), c.return = d, c;
      Nr(d, c);
    }
    return null;
  }
  function m(d, c, p, k) {
    var E = c !== null ? c.key : null;
    if (typeof p == "string" && p !== "" || typeof p == "number") return E !== null ? null : o(d, c, "" + p, k);
    if (typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case pr:
          return p.key === E ? s(d, c, p, k) : null;
        case Yt:
          return p.key === E ? f(d, c, p, k) : null;
        case ot:
          return E = p._init, m(
            d,
            c,
            E(p._payload),
            k
          );
      }
      if (Rn(p) || En(p)) return E !== null ? null : y(d, c, p, k, null);
      Nr(d, p);
    }
    return null;
  }
  function g(d, c, p, k, E) {
    if (typeof k == "string" && k !== "" || typeof k == "number") return d = d.get(p) || null, o(c, d, "" + k, E);
    if (typeof k == "object" && k !== null) {
      switch (k.$$typeof) {
        case pr:
          return d = d.get(k.key === null ? p : k.key) || null, s(c, d, k, E);
        case Yt:
          return d = d.get(k.key === null ? p : k.key) || null, f(c, d, k, E);
        case ot:
          var j = k._init;
          return g(d, c, p, j(k._payload), E);
      }
      if (Rn(k) || En(k)) return d = d.get(p) || null, y(c, d, k, E, null);
      Nr(c, k);
    }
    return null;
  }
  function v(d, c, p, k) {
    for (var E = null, j = null, C = c, _ = c = 0, $ = null; C !== null && _ < p.length; _++) {
      C.index > _ ? ($ = C, C = null) : $ = C.sibling;
      var z = m(d, C, p[_], k);
      if (z === null) {
        C === null && (C = $);
        break;
      }
      e && C && z.alternate === null && t(d, C), c = i(z, c, _), j === null ? E = z : j.sibling = z, j = z, C = $;
    }
    if (_ === p.length) return n(d, C), B && Tt(d, _), E;
    if (C === null) {
      for (; _ < p.length; _++) C = h(d, p[_], k), C !== null && (c = i(C, c, _), j === null ? E = C : j.sibling = C, j = C);
      return B && Tt(d, _), E;
    }
    for (C = r(d, C); _ < p.length; _++) $ = g(C, d, _, p[_], k), $ !== null && (e && $.alternate !== null && C.delete($.key === null ? _ : $.key), c = i($, c, _), j === null ? E = $ : j.sibling = $, j = $);
    return e && C.forEach(function(re) {
      return t(d, re);
    }), B && Tt(d, _), E;
  }
  function w(d, c, p, k) {
    var E = En(p);
    if (typeof E != "function") throw Error(x(150));
    if (p = E.call(p), p == null) throw Error(x(151));
    for (var j = E = null, C = c, _ = c = 0, $ = null, z = p.next(); C !== null && !z.done; _++, z = p.next()) {
      C.index > _ ? ($ = C, C = null) : $ = C.sibling;
      var re = m(d, C, z.value, k);
      if (re === null) {
        C === null && (C = $);
        break;
      }
      e && C && re.alternate === null && t(d, C), c = i(re, c, _), j === null ? E = re : j.sibling = re, j = re, C = $;
    }
    if (z.done) return n(
      d,
      C
    ), B && Tt(d, _), E;
    if (C === null) {
      for (; !z.done; _++, z = p.next()) z = h(d, z.value, k), z !== null && (c = i(z, c, _), j === null ? E = z : j.sibling = z, j = z);
      return B && Tt(d, _), E;
    }
    for (C = r(d, C); !z.done; _++, z = p.next()) z = g(C, d, _, z.value, k), z !== null && (e && z.alternate !== null && C.delete(z.key === null ? _ : z.key), c = i(z, c, _), j === null ? E = z : j.sibling = z, j = z);
    return e && C.forEach(function(Oe) {
      return t(d, Oe);
    }), B && Tt(d, _), E;
  }
  function T(d, c, p, k) {
    if (typeof p == "object" && p !== null && p.type === Xt && p.key === null && (p = p.props.children), typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case pr:
          e: {
            for (var E = p.key, j = c; j !== null; ) {
              if (j.key === E) {
                if (E = p.type, E === Xt) {
                  if (j.tag === 7) {
                    n(d, j.sibling), c = l(j, p.props.children), c.return = d, d = c;
                    break e;
                  }
                } else if (j.elementType === E || typeof E == "object" && E !== null && E.$$typeof === ot && Mo(E) === j.type) {
                  n(d, j.sibling), c = l(j, p.props), c.ref = Pn(d, j, p), c.return = d, d = c;
                  break e;
                }
                n(d, j);
                break;
              } else t(d, j);
              j = j.sibling;
            }
            p.type === Xt ? (c = Ft(p.props.children, d.mode, k, p.key), c.return = d, d = c) : (k = Br(p.type, p.key, p.props, null, d.mode, k), k.ref = Pn(d, c, p), k.return = d, d = k);
          }
          return u(d);
        case Yt:
          e: {
            for (j = p.key; c !== null; ) {
              if (c.key === j) if (c.tag === 4 && c.stateNode.containerInfo === p.containerInfo && c.stateNode.implementation === p.implementation) {
                n(d, c.sibling), c = l(c, p.children || []), c.return = d, d = c;
                break e;
              } else {
                n(d, c);
                break;
              }
              else t(d, c);
              c = c.sibling;
            }
            c = li(p, d.mode, k), c.return = d, d = c;
          }
          return u(d);
        case ot:
          return j = p._init, T(d, c, j(p._payload), k);
      }
      if (Rn(p)) return v(d, c, p, k);
      if (En(p)) return w(d, c, p, k);
      Nr(d, p);
    }
    return typeof p == "string" && p !== "" || typeof p == "number" ? (p = "" + p, c !== null && c.tag === 6 ? (n(d, c.sibling), c = l(c, p), c.return = d, d = c) : (n(d, c), c = ri(p, d.mode, k), c.return = d, d = c), u(d)) : n(d, c);
  }
  return T;
}
var vn = Sa(!0), Ea = Sa(!1), rl = Nt(null), ll = null, rn = null, Su = null;
function Eu() {
  Su = rn = ll = null;
}
function Nu(e) {
  var t = rl.current;
  V(rl), e._currentValue = t;
}
function Mi(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function fn(e, t) {
  ll = e, Su = rn = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (pe = !0), e.firstContext = null);
}
function _e(e) {
  var t = e._currentValue;
  if (Su !== e) if (e = { context: e, memoizedValue: t, next: null }, rn === null) {
    if (ll === null) throw Error(x(308));
    rn = e, ll.dependencies = { lanes: 0, firstContext: e };
  } else rn = rn.next = e;
  return t;
}
var Mt = null;
function ju(e) {
  Mt === null ? Mt = [e] : Mt.push(e);
}
function Na(e, t, n, r) {
  var l = t.interleaved;
  return l === null ? (n.next = n, ju(t)) : (n.next = l.next, l.next = n), t.interleaved = n, tt(e, r);
}
function tt(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var st = !1;
function Cu(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function ja(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function qe(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function yt(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, M & 2) {
    var l = r.pending;
    return l === null ? t.next = t : (t.next = l.next, l.next = t), r.pending = t, tt(e, n);
  }
  return l = r.interleaved, l === null ? (t.next = t, ju(r)) : (t.next = l.next, l.next = t), r.interleaved = t, tt(e, n);
}
function Or(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, fu(e, n);
  }
}
function Do(e, t) {
  var n = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, n === r)) {
    var l = null, i = null;
    if (n = n.firstBaseUpdate, n !== null) {
      do {
        var u = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
        i === null ? l = i = u : i = i.next = u, n = n.next;
      } while (n !== null);
      i === null ? l = i = t : i = i.next = t;
    } else l = i = t;
    n = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: i, shared: r.shared, effects: r.effects }, e.updateQueue = n;
    return;
  }
  e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
}
function il(e, t, n, r) {
  var l = e.updateQueue;
  st = !1;
  var i = l.firstBaseUpdate, u = l.lastBaseUpdate, o = l.shared.pending;
  if (o !== null) {
    l.shared.pending = null;
    var s = o, f = s.next;
    s.next = null, u === null ? i = f : u.next = f, u = s;
    var y = e.alternate;
    y !== null && (y = y.updateQueue, o = y.lastBaseUpdate, o !== u && (o === null ? y.firstBaseUpdate = f : o.next = f, y.lastBaseUpdate = s));
  }
  if (i !== null) {
    var h = l.baseState;
    u = 0, y = f = s = null, o = i;
    do {
      var m = o.lane, g = o.eventTime;
      if ((r & m) === m) {
        y !== null && (y = y.next = {
          eventTime: g,
          lane: 0,
          tag: o.tag,
          payload: o.payload,
          callback: o.callback,
          next: null
        });
        e: {
          var v = e, w = o;
          switch (m = t, g = n, w.tag) {
            case 1:
              if (v = w.payload, typeof v == "function") {
                h = v.call(g, h, m);
                break e;
              }
              h = v;
              break e;
            case 3:
              v.flags = v.flags & -65537 | 128;
            case 0:
              if (v = w.payload, m = typeof v == "function" ? v.call(g, h, m) : v, m == null) break e;
              h = Q({}, h, m);
              break e;
            case 2:
              st = !0;
          }
        }
        o.callback !== null && o.lane !== 0 && (e.flags |= 64, m = l.effects, m === null ? l.effects = [o] : m.push(o));
      } else g = { eventTime: g, lane: m, tag: o.tag, payload: o.payload, callback: o.callback, next: null }, y === null ? (f = y = g, s = h) : y = y.next = g, u |= m;
      if (o = o.next, o === null) {
        if (o = l.shared.pending, o === null) break;
        m = o, o = m.next, m.next = null, l.lastBaseUpdate = m, l.shared.pending = null;
      }
    } while (!0);
    if (y === null && (s = h), l.baseState = s, l.firstBaseUpdate = f, l.lastBaseUpdate = y, t = l.shared.interleaved, t !== null) {
      l = t;
      do
        u |= l.lane, l = l.next;
      while (l !== t);
    } else i === null && (l.shared.lanes = 0);
    Vt |= u, e.lanes = u, e.memoizedState = h;
  }
}
function Oo(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], l = r.callback;
    if (l !== null) {
      if (r.callback = null, r = n, typeof l != "function") throw Error(x(191, l));
      l.call(r);
    }
  }
}
var fr = {}, He = Nt(fr), tr = Nt(fr), nr = Nt(fr);
function Dt(e) {
  if (e === fr) throw Error(x(174));
  return e;
}
function _u(e, t) {
  switch (A(nr, t), A(tr, e), A(He, fr), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : mi(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = mi(t, e);
  }
  V(He), A(He, t);
}
function yn() {
  V(He), V(tr), V(nr);
}
function Ca(e) {
  Dt(nr.current);
  var t = Dt(He.current), n = mi(t, e.type);
  t !== n && (A(tr, e), A(He, n));
}
function Pu(e) {
  tr.current === e && (V(He), V(tr));
}
var H = Nt(0);
function ul(e) {
  for (var t = e; t !== null; ) {
    if (t.tag === 13) {
      var n = t.memoizedState;
      if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
    } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
      if (t.flags & 128) return t;
    } else if (t.child !== null) {
      t.child.return = t, t = t.child;
      continue;
    }
    if (t === e) break;
    for (; t.sibling === null; ) {
      if (t.return === null || t.return === e) return null;
      t = t.return;
    }
    t.sibling.return = t.return, t = t.sibling;
  }
  return null;
}
var Jl = [];
function zu() {
  for (var e = 0; e < Jl.length; e++) Jl[e]._workInProgressVersionPrimary = null;
  Jl.length = 0;
}
var Fr = rt.ReactCurrentDispatcher, ql = rt.ReactCurrentBatchConfig, Ut = 0, W = null, Z = null, q = null, ol = !1, Un = !1, rr = 0, Sd = 0;
function le() {
  throw Error(x(321));
}
function Lu(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!De(e[n], t[n])) return !1;
  return !0;
}
function Tu(e, t, n, r, l, i) {
  if (Ut = i, W = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Fr.current = e === null || e.memoizedState === null ? Cd : _d, e = n(r, l), Un) {
    i = 0;
    do {
      if (Un = !1, rr = 0, 25 <= i) throw Error(x(301));
      i += 1, q = Z = null, t.updateQueue = null, Fr.current = Pd, e = n(r, l);
    } while (Un);
  }
  if (Fr.current = sl, t = Z !== null && Z.next !== null, Ut = 0, q = Z = W = null, ol = !1, t) throw Error(x(300));
  return e;
}
function Ru() {
  var e = rr !== 0;
  return rr = 0, e;
}
function Ue() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return q === null ? W.memoizedState = q = e : q = q.next = e, q;
}
function Pe() {
  if (Z === null) {
    var e = W.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = Z.next;
  var t = q === null ? W.memoizedState : q.next;
  if (t !== null) q = t, Z = e;
  else {
    if (e === null) throw Error(x(310));
    Z = e, e = { memoizedState: Z.memoizedState, baseState: Z.baseState, baseQueue: Z.baseQueue, queue: Z.queue, next: null }, q === null ? W.memoizedState = q = e : q = q.next = e;
  }
  return q;
}
function lr(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function bl(e) {
  var t = Pe(), n = t.queue;
  if (n === null) throw Error(x(311));
  n.lastRenderedReducer = e;
  var r = Z, l = r.baseQueue, i = n.pending;
  if (i !== null) {
    if (l !== null) {
      var u = l.next;
      l.next = i.next, i.next = u;
    }
    r.baseQueue = l = i, n.pending = null;
  }
  if (l !== null) {
    i = l.next, r = r.baseState;
    var o = u = null, s = null, f = i;
    do {
      var y = f.lane;
      if ((Ut & y) === y) s !== null && (s = s.next = { lane: 0, action: f.action, hasEagerState: f.hasEagerState, eagerState: f.eagerState, next: null }), r = f.hasEagerState ? f.eagerState : e(r, f.action);
      else {
        var h = {
          lane: y,
          action: f.action,
          hasEagerState: f.hasEagerState,
          eagerState: f.eagerState,
          next: null
        };
        s === null ? (o = s = h, u = r) : s = s.next = h, W.lanes |= y, Vt |= y;
      }
      f = f.next;
    } while (f !== null && f !== i);
    s === null ? u = r : s.next = o, De(r, t.memoizedState) || (pe = !0), t.memoizedState = r, t.baseState = u, t.baseQueue = s, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    l = e;
    do
      i = l.lane, W.lanes |= i, Vt |= i, l = l.next;
    while (l !== e);
  } else l === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function ei(e) {
  var t = Pe(), n = t.queue;
  if (n === null) throw Error(x(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, l = n.pending, i = t.memoizedState;
  if (l !== null) {
    n.pending = null;
    var u = l = l.next;
    do
      i = e(i, u.action), u = u.next;
    while (u !== l);
    De(i, t.memoizedState) || (pe = !0), t.memoizedState = i, t.baseQueue === null && (t.baseState = i), n.lastRenderedState = i;
  }
  return [i, r];
}
function _a() {
}
function Pa(e, t) {
  var n = W, r = Pe(), l = t(), i = !De(r.memoizedState, l);
  if (i && (r.memoizedState = l, pe = !0), r = r.queue, Iu(Ta.bind(null, n, r, e), [e]), r.getSnapshot !== t || i || q !== null && q.memoizedState.tag & 1) {
    if (n.flags |= 2048, ir(9, La.bind(null, n, r, l, t), void 0, null), b === null) throw Error(x(349));
    Ut & 30 || za(n, t, l);
  }
  return l;
}
function za(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = W.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, W.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function La(e, t, n, r) {
  t.value = n, t.getSnapshot = r, Ra(t) && Ia(e);
}
function Ta(e, t, n) {
  return n(function() {
    Ra(t) && Ia(e);
  });
}
function Ra(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !De(e, n);
  } catch {
    return !0;
  }
}
function Ia(e) {
  var t = tt(e, 1);
  t !== null && Me(t, e, 1, -1);
}
function Fo(e) {
  var t = Ue();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: lr, lastRenderedState: e }, t.queue = e, e = e.dispatch = jd.bind(null, W, e), [t.memoizedState, e];
}
function ir(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = W.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, W.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function Ma() {
  return Pe().memoizedState;
}
function $r(e, t, n, r) {
  var l = Ue();
  W.flags |= e, l.memoizedState = ir(1 | t, n, void 0, r === void 0 ? null : r);
}
function Sl(e, t, n, r) {
  var l = Pe();
  r = r === void 0 ? null : r;
  var i = void 0;
  if (Z !== null) {
    var u = Z.memoizedState;
    if (i = u.destroy, r !== null && Lu(r, u.deps)) {
      l.memoizedState = ir(t, n, i, r);
      return;
    }
  }
  W.flags |= e, l.memoizedState = ir(1 | t, n, i, r);
}
function $o(e, t) {
  return $r(8390656, 8, e, t);
}
function Iu(e, t) {
  return Sl(2048, 8, e, t);
}
function Da(e, t) {
  return Sl(4, 2, e, t);
}
function Oa(e, t) {
  return Sl(4, 4, e, t);
}
function Fa(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function $a(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Sl(4, 4, Fa.bind(null, t, e), n);
}
function Mu() {
}
function Aa(e, t) {
  var n = Pe();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Lu(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function Ua(e, t) {
  var n = Pe();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Lu(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function Va(e, t, n) {
  return Ut & 21 ? (De(n, t) || (n = Ks(), W.lanes |= n, Vt |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, pe = !0), e.memoizedState = n);
}
function Ed(e, t) {
  var n = O;
  O = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = ql.transition;
  ql.transition = {};
  try {
    e(!1), t();
  } finally {
    O = n, ql.transition = r;
  }
}
function Ba() {
  return Pe().memoizedState;
}
function Nd(e, t, n) {
  var r = kt(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, Ha(e)) Wa(t, n);
  else if (n = Na(e, t, n, r), n !== null) {
    var l = ae();
    Me(n, e, r, l), Qa(n, t, r);
  }
}
function jd(e, t, n) {
  var r = kt(e), l = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (Ha(e)) Wa(t, l);
  else {
    var i = e.alternate;
    if (e.lanes === 0 && (i === null || i.lanes === 0) && (i = t.lastRenderedReducer, i !== null)) try {
      var u = t.lastRenderedState, o = i(u, n);
      if (l.hasEagerState = !0, l.eagerState = o, De(o, u)) {
        var s = t.interleaved;
        s === null ? (l.next = l, ju(t)) : (l.next = s.next, s.next = l), t.interleaved = l;
        return;
      }
    } catch {
    } finally {
    }
    n = Na(e, t, l, r), n !== null && (l = ae(), Me(n, e, r, l), Qa(n, t, r));
  }
}
function Ha(e) {
  var t = e.alternate;
  return e === W || t !== null && t === W;
}
function Wa(e, t) {
  Un = ol = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function Qa(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, fu(e, n);
  }
}
var sl = { readContext: _e, useCallback: le, useContext: le, useEffect: le, useImperativeHandle: le, useInsertionEffect: le, useLayoutEffect: le, useMemo: le, useReducer: le, useRef: le, useState: le, useDebugValue: le, useDeferredValue: le, useTransition: le, useMutableSource: le, useSyncExternalStore: le, useId: le, unstable_isNewReconciler: !1 }, Cd = { readContext: _e, useCallback: function(e, t) {
  return Ue().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: _e, useEffect: $o, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, $r(
    4194308,
    4,
    Fa.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return $r(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return $r(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = Ue();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = Ue();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = Nd.bind(null, W, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = Ue();
  return e = { current: e }, t.memoizedState = e;
}, useState: Fo, useDebugValue: Mu, useDeferredValue: function(e) {
  return Ue().memoizedState = e;
}, useTransition: function() {
  var e = Fo(!1), t = e[0];
  return e = Ed.bind(null, e[1]), Ue().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = W, l = Ue();
  if (B) {
    if (n === void 0) throw Error(x(407));
    n = n();
  } else {
    if (n = t(), b === null) throw Error(x(349));
    Ut & 30 || za(r, t, n);
  }
  l.memoizedState = n;
  var i = { value: n, getSnapshot: t };
  return l.queue = i, $o(Ta.bind(
    null,
    r,
    i,
    e
  ), [e]), r.flags |= 2048, ir(9, La.bind(null, r, i, n, t), void 0, null), n;
}, useId: function() {
  var e = Ue(), t = b.identifierPrefix;
  if (B) {
    var n = Je, r = Ze;
    n = (r & ~(1 << 32 - Ie(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = rr++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = Sd++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, _d = {
  readContext: _e,
  useCallback: Aa,
  useContext: _e,
  useEffect: Iu,
  useImperativeHandle: $a,
  useInsertionEffect: Da,
  useLayoutEffect: Oa,
  useMemo: Ua,
  useReducer: bl,
  useRef: Ma,
  useState: function() {
    return bl(lr);
  },
  useDebugValue: Mu,
  useDeferredValue: function(e) {
    var t = Pe();
    return Va(t, Z.memoizedState, e);
  },
  useTransition: function() {
    var e = bl(lr)[0], t = Pe().memoizedState;
    return [e, t];
  },
  useMutableSource: _a,
  useSyncExternalStore: Pa,
  useId: Ba,
  unstable_isNewReconciler: !1
}, Pd = { readContext: _e, useCallback: Aa, useContext: _e, useEffect: Iu, useImperativeHandle: $a, useInsertionEffect: Da, useLayoutEffect: Oa, useMemo: Ua, useReducer: ei, useRef: Ma, useState: function() {
  return ei(lr);
}, useDebugValue: Mu, useDeferredValue: function(e) {
  var t = Pe();
  return Z === null ? t.memoizedState = e : Va(t, Z.memoizedState, e);
}, useTransition: function() {
  var e = ei(lr)[0], t = Pe().memoizedState;
  return [e, t];
}, useMutableSource: _a, useSyncExternalStore: Pa, useId: Ba, unstable_isNewReconciler: !1 };
function Le(e, t) {
  if (e && e.defaultProps) {
    t = Q({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function Di(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : Q({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var El = { isMounted: function(e) {
  return (e = e._reactInternals) ? Wt(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = ae(), l = kt(e), i = qe(r, l);
  i.payload = t, n != null && (i.callback = n), t = yt(e, i, l), t !== null && (Me(t, e, l, r), Or(t, e, l));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = ae(), l = kt(e), i = qe(r, l);
  i.tag = 1, i.payload = t, n != null && (i.callback = n), t = yt(e, i, l), t !== null && (Me(t, e, l, r), Or(t, e, l));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = ae(), r = kt(e), l = qe(n, r);
  l.tag = 2, t != null && (l.callback = t), t = yt(e, l, r), t !== null && (Me(t, e, r, n), Or(t, e, r));
} };
function Ao(e, t, n, r, l, i, u) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, i, u) : t.prototype && t.prototype.isPureReactComponent ? !Jn(n, r) || !Jn(l, i) : !0;
}
function Ka(e, t, n) {
  var r = !1, l = St, i = t.contextType;
  return typeof i == "object" && i !== null ? i = _e(i) : (l = he(t) ? $t : oe.current, r = t.contextTypes, i = (r = r != null) ? mn(e, l) : St), t = new t(n, i), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = El, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = i), t;
}
function Uo(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && El.enqueueReplaceState(t, t.state, null);
}
function Oi(e, t, n, r) {
  var l = e.stateNode;
  l.props = n, l.state = e.memoizedState, l.refs = {}, Cu(e);
  var i = t.contextType;
  typeof i == "object" && i !== null ? l.context = _e(i) : (i = he(t) ? $t : oe.current, l.context = mn(e, i)), l.state = e.memoizedState, i = t.getDerivedStateFromProps, typeof i == "function" && (Di(e, t, i, n), l.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (t = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), t !== l.state && El.enqueueReplaceState(l, l.state, null), il(e, n, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
}
function gn(e, t) {
  try {
    var n = "", r = t;
    do
      n += tf(r), r = r.return;
    while (r);
    var l = n;
  } catch (i) {
    l = `
Error generating stack: ` + i.message + `
` + i.stack;
  }
  return { value: e, source: t, stack: l, digest: null };
}
function ti(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function Fi(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var zd = typeof WeakMap == "function" ? WeakMap : Map;
function Ga(e, t, n) {
  n = qe(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    cl || (cl = !0, Gi = r), Fi(e, t);
  }, n;
}
function Ya(e, t, n) {
  n = qe(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var l = t.value;
    n.payload = function() {
      return r(l);
    }, n.callback = function() {
      Fi(e, t);
    };
  }
  var i = e.stateNode;
  return i !== null && typeof i.componentDidCatch == "function" && (n.callback = function() {
    Fi(e, t), typeof r != "function" && (gt === null ? gt = /* @__PURE__ */ new Set([this]) : gt.add(this));
    var u = t.stack;
    this.componentDidCatch(t.value, { componentStack: u !== null ? u : "" });
  }), n;
}
function Vo(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new zd();
    var l = /* @__PURE__ */ new Set();
    r.set(t, l);
  } else l = r.get(t), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(t, l));
  l.has(n) || (l.add(n), e = Hd.bind(null, e, t, n), t.then(e, e));
}
function Bo(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function Ho(e, t, n, r, l) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = l, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = qe(-1, 1), t.tag = 2, yt(n, t, 1))), n.lanes |= 1), e);
}
var Ld = rt.ReactCurrentOwner, pe = !1;
function se(e, t, n, r) {
  t.child = e === null ? Ea(t, null, n, r) : vn(t, e.child, n, r);
}
function Wo(e, t, n, r, l) {
  n = n.render;
  var i = t.ref;
  return fn(t, l), r = Tu(e, t, n, r, i, l), n = Ru(), e !== null && !pe ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, nt(e, t, l)) : (B && n && ku(t), t.flags |= 1, se(e, t, r, l), t.child);
}
function Qo(e, t, n, r, l) {
  if (e === null) {
    var i = n.type;
    return typeof i == "function" && !Bu(i) && i.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = i, Xa(e, t, i, r, l)) : (e = Br(n.type, null, r, t, t.mode, l), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (i = e.child, !(e.lanes & l)) {
    var u = i.memoizedProps;
    if (n = n.compare, n = n !== null ? n : Jn, n(u, r) && e.ref === t.ref) return nt(e, t, l);
  }
  return t.flags |= 1, e = xt(i, r), e.ref = t.ref, e.return = t, t.child = e;
}
function Xa(e, t, n, r, l) {
  if (e !== null) {
    var i = e.memoizedProps;
    if (Jn(i, r) && e.ref === t.ref) if (pe = !1, t.pendingProps = r = i, (e.lanes & l) !== 0) e.flags & 131072 && (pe = !0);
    else return t.lanes = e.lanes, nt(e, t, l);
  }
  return $i(e, t, n, r, l);
}
function Za(e, t, n) {
  var r = t.pendingProps, l = r.children, i = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, A(un, ye), ye |= n;
  else {
    if (!(n & 1073741824)) return e = i !== null ? i.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, A(un, ye), ye |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = i !== null ? i.baseLanes : n, A(un, ye), ye |= r;
  }
  else i !== null ? (r = i.baseLanes | n, t.memoizedState = null) : r = n, A(un, ye), ye |= r;
  return se(e, t, l, n), t.child;
}
function Ja(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function $i(e, t, n, r, l) {
  var i = he(n) ? $t : oe.current;
  return i = mn(t, i), fn(t, l), n = Tu(e, t, n, r, i, l), r = Ru(), e !== null && !pe ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, nt(e, t, l)) : (B && r && ku(t), t.flags |= 1, se(e, t, n, l), t.child);
}
function Ko(e, t, n, r, l) {
  if (he(n)) {
    var i = !0;
    el(t);
  } else i = !1;
  if (fn(t, l), t.stateNode === null) Ar(e, t), Ka(t, n, r), Oi(t, n, r, l), r = !0;
  else if (e === null) {
    var u = t.stateNode, o = t.memoizedProps;
    u.props = o;
    var s = u.context, f = n.contextType;
    typeof f == "object" && f !== null ? f = _e(f) : (f = he(n) ? $t : oe.current, f = mn(t, f));
    var y = n.getDerivedStateFromProps, h = typeof y == "function" || typeof u.getSnapshotBeforeUpdate == "function";
    h || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (o !== r || s !== f) && Uo(t, u, r, f), st = !1;
    var m = t.memoizedState;
    u.state = m, il(t, r, u, l), s = t.memoizedState, o !== r || m !== s || me.current || st ? (typeof y == "function" && (Di(t, n, y, r), s = t.memoizedState), (o = st || Ao(t, n, o, r, m, s, f)) ? (h || typeof u.UNSAFE_componentWillMount != "function" && typeof u.componentWillMount != "function" || (typeof u.componentWillMount == "function" && u.componentWillMount(), typeof u.UNSAFE_componentWillMount == "function" && u.UNSAFE_componentWillMount()), typeof u.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = s), u.props = r, u.state = s, u.context = f, r = o) : (typeof u.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    u = t.stateNode, ja(e, t), o = t.memoizedProps, f = t.type === t.elementType ? o : Le(t.type, o), u.props = f, h = t.pendingProps, m = u.context, s = n.contextType, typeof s == "object" && s !== null ? s = _e(s) : (s = he(n) ? $t : oe.current, s = mn(t, s));
    var g = n.getDerivedStateFromProps;
    (y = typeof g == "function" || typeof u.getSnapshotBeforeUpdate == "function") || typeof u.UNSAFE_componentWillReceiveProps != "function" && typeof u.componentWillReceiveProps != "function" || (o !== h || m !== s) && Uo(t, u, r, s), st = !1, m = t.memoizedState, u.state = m, il(t, r, u, l);
    var v = t.memoizedState;
    o !== h || m !== v || me.current || st ? (typeof g == "function" && (Di(t, n, g, r), v = t.memoizedState), (f = st || Ao(t, n, f, r, m, v, s) || !1) ? (y || typeof u.UNSAFE_componentWillUpdate != "function" && typeof u.componentWillUpdate != "function" || (typeof u.componentWillUpdate == "function" && u.componentWillUpdate(r, v, s), typeof u.UNSAFE_componentWillUpdate == "function" && u.UNSAFE_componentWillUpdate(r, v, s)), typeof u.componentDidUpdate == "function" && (t.flags |= 4), typeof u.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof u.componentDidUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = v), u.props = r, u.state = v, u.context = s, r = f) : (typeof u.componentDidUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 4), typeof u.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return Ai(e, t, n, r, i, l);
}
function Ai(e, t, n, r, l, i) {
  Ja(e, t);
  var u = (t.flags & 128) !== 0;
  if (!r && !u) return l && To(t, n, !1), nt(e, t, i);
  r = t.stateNode, Ld.current = t;
  var o = u && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && u ? (t.child = vn(t, e.child, null, i), t.child = vn(t, null, o, i)) : se(e, t, o, i), t.memoizedState = r.state, l && To(t, n, !0), t.child;
}
function qa(e) {
  var t = e.stateNode;
  t.pendingContext ? Lo(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Lo(e, t.context, !1), _u(e, t.containerInfo);
}
function Go(e, t, n, r, l) {
  return hn(), wu(l), t.flags |= 256, se(e, t, n, r), t.child;
}
var Ui = { dehydrated: null, treeContext: null, retryLane: 0 };
function Vi(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function ba(e, t, n) {
  var r = t.pendingProps, l = H.current, i = !1, u = (t.flags & 128) !== 0, o;
  if ((o = u) || (o = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), o ? (i = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), A(H, l & 1), e === null)
    return Ii(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (u = r.children, e = r.fallback, i ? (r = t.mode, i = t.child, u = { mode: "hidden", children: u }, !(r & 1) && i !== null ? (i.childLanes = 0, i.pendingProps = u) : i = Cl(u, r, 0, null), e = Ft(e, r, n, null), i.return = t, e.return = t, i.sibling = e, t.child = i, t.child.memoizedState = Vi(n), t.memoizedState = Ui, e) : Du(t, u));
  if (l = e.memoizedState, l !== null && (o = l.dehydrated, o !== null)) return Td(e, t, u, r, o, l, n);
  if (i) {
    i = r.fallback, u = t.mode, l = e.child, o = l.sibling;
    var s = { mode: "hidden", children: r.children };
    return !(u & 1) && t.child !== l ? (r = t.child, r.childLanes = 0, r.pendingProps = s, t.deletions = null) : (r = xt(l, s), r.subtreeFlags = l.subtreeFlags & 14680064), o !== null ? i = xt(o, i) : (i = Ft(i, u, n, null), i.flags |= 2), i.return = t, r.return = t, r.sibling = i, t.child = r, r = i, i = t.child, u = e.child.memoizedState, u = u === null ? Vi(n) : { baseLanes: u.baseLanes | n, cachePool: null, transitions: u.transitions }, i.memoizedState = u, i.childLanes = e.childLanes & ~n, t.memoizedState = Ui, r;
  }
  return i = e.child, e = i.sibling, r = xt(i, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function Du(e, t) {
  return t = Cl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function jr(e, t, n, r) {
  return r !== null && wu(r), vn(t, e.child, null, n), e = Du(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function Td(e, t, n, r, l, i, u) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = ti(Error(x(422))), jr(e, t, u, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (i = r.fallback, l = t.mode, r = Cl({ mode: "visible", children: r.children }, l, 0, null), i = Ft(i, l, u, null), i.flags |= 2, r.return = t, i.return = t, r.sibling = i, t.child = r, t.mode & 1 && vn(t, e.child, null, u), t.child.memoizedState = Vi(u), t.memoizedState = Ui, i);
  if (!(t.mode & 1)) return jr(e, t, u, null);
  if (l.data === "$!") {
    if (r = l.nextSibling && l.nextSibling.dataset, r) var o = r.dgst;
    return r = o, i = Error(x(419)), r = ti(i, r, void 0), jr(e, t, u, r);
  }
  if (o = (u & e.childLanes) !== 0, pe || o) {
    if (r = b, r !== null) {
      switch (u & -u) {
        case 4:
          l = 2;
          break;
        case 16:
          l = 8;
          break;
        case 64:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
        case 67108864:
          l = 32;
          break;
        case 536870912:
          l = 268435456;
          break;
        default:
          l = 0;
      }
      l = l & (r.suspendedLanes | u) ? 0 : l, l !== 0 && l !== i.retryLane && (i.retryLane = l, tt(e, l), Me(r, e, l, -1));
    }
    return Vu(), r = ti(Error(x(421))), jr(e, t, u, r);
  }
  return l.data === "$?" ? (t.flags |= 128, t.child = e.child, t = Wd.bind(null, e), l._reactRetry = t, null) : (e = i.treeContext, ge = vt(l.nextSibling), ke = t, B = !0, Re = null, e !== null && (Ee[Ne++] = Ze, Ee[Ne++] = Je, Ee[Ne++] = At, Ze = e.id, Je = e.overflow, At = t), t = Du(t, r.children), t.flags |= 4096, t);
}
function Yo(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), Mi(e.return, t, n);
}
function ni(e, t, n, r, l) {
  var i = e.memoizedState;
  i === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: l } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = r, i.tail = n, i.tailMode = l);
}
function ec(e, t, n) {
  var r = t.pendingProps, l = r.revealOrder, i = r.tail;
  if (se(e, t, r.children, n), r = H.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && Yo(e, n, t);
      else if (e.tag === 19) Yo(e, n, t);
      else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break e;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) break e;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    r &= 1;
  }
  if (A(H, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (l) {
    case "forwards":
      for (n = t.child, l = null; n !== null; ) e = n.alternate, e !== null && ul(e) === null && (l = n), n = n.sibling;
      n = l, n === null ? (l = t.child, t.child = null) : (l = n.sibling, n.sibling = null), ni(t, !1, l, n, i);
      break;
    case "backwards":
      for (n = null, l = t.child, t.child = null; l !== null; ) {
        if (e = l.alternate, e !== null && ul(e) === null) {
          t.child = l;
          break;
        }
        e = l.sibling, l.sibling = n, n = l, l = e;
      }
      ni(t, !0, n, null, i);
      break;
    case "together":
      ni(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Ar(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function nt(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), Vt |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(x(153));
  if (t.child !== null) {
    for (e = t.child, n = xt(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = xt(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function Rd(e, t, n) {
  switch (t.tag) {
    case 3:
      qa(t), hn();
      break;
    case 5:
      Ca(t);
      break;
    case 1:
      he(t.type) && el(t);
      break;
    case 4:
      _u(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, l = t.memoizedProps.value;
      A(rl, r._currentValue), r._currentValue = l;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (A(H, H.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? ba(e, t, n) : (A(H, H.current & 1), e = nt(e, t, n), e !== null ? e.sibling : null);
      A(H, H.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return ec(e, t, n);
        t.flags |= 128;
      }
      if (l = t.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), A(H, H.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, Za(e, t, n);
  }
  return nt(e, t, n);
}
var tc, Bi, nc, rc;
tc = function(e, t) {
  for (var n = t.child; n !== null; ) {
    if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
    else if (n.tag !== 4 && n.child !== null) {
      n.child.return = n, n = n.child;
      continue;
    }
    if (n === t) break;
    for (; n.sibling === null; ) {
      if (n.return === null || n.return === t) return;
      n = n.return;
    }
    n.sibling.return = n.return, n = n.sibling;
  }
};
Bi = function() {
};
nc = function(e, t, n, r) {
  var l = e.memoizedProps;
  if (l !== r) {
    e = t.stateNode, Dt(He.current);
    var i = null;
    switch (n) {
      case "input":
        l = ci(e, l), r = ci(e, r), i = [];
        break;
      case "select":
        l = Q({}, l, { value: void 0 }), r = Q({}, r, { value: void 0 }), i = [];
        break;
      case "textarea":
        l = pi(e, l), r = pi(e, r), i = [];
        break;
      default:
        typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = qr);
    }
    hi(n, r);
    var u;
    n = null;
    for (f in l) if (!r.hasOwnProperty(f) && l.hasOwnProperty(f) && l[f] != null) if (f === "style") {
      var o = l[f];
      for (u in o) o.hasOwnProperty(u) && (n || (n = {}), n[u] = "");
    } else f !== "dangerouslySetInnerHTML" && f !== "children" && f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && f !== "autoFocus" && (Wn.hasOwnProperty(f) ? i || (i = []) : (i = i || []).push(f, null));
    for (f in r) {
      var s = r[f];
      if (o = l != null ? l[f] : void 0, r.hasOwnProperty(f) && s !== o && (s != null || o != null)) if (f === "style") if (o) {
        for (u in o) !o.hasOwnProperty(u) || s && s.hasOwnProperty(u) || (n || (n = {}), n[u] = "");
        for (u in s) s.hasOwnProperty(u) && o[u] !== s[u] && (n || (n = {}), n[u] = s[u]);
      } else n || (i || (i = []), i.push(
        f,
        n
      )), n = s;
      else f === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, o = o ? o.__html : void 0, s != null && o !== s && (i = i || []).push(f, s)) : f === "children" ? typeof s != "string" && typeof s != "number" || (i = i || []).push(f, "" + s) : f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && (Wn.hasOwnProperty(f) ? (s != null && f === "onScroll" && U("scroll", e), i || o === s || (i = [])) : (i = i || []).push(f, s));
    }
    n && (i = i || []).push("style", n);
    var f = i;
    (t.updateQueue = f) && (t.flags |= 4);
  }
};
rc = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function zn(e, t) {
  if (!B) switch (e.tailMode) {
    case "hidden":
      t = e.tail;
      for (var n = null; t !== null; ) t.alternate !== null && (n = t), t = t.sibling;
      n === null ? e.tail = null : n.sibling = null;
      break;
    case "collapsed":
      n = e.tail;
      for (var r = null; n !== null; ) n.alternate !== null && (r = n), n = n.sibling;
      r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
  }
}
function ie(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
  else for (l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function Id(e, t, n) {
  var r = t.pendingProps;
  switch (xu(t), t.tag) {
    case 2:
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return ie(t), null;
    case 1:
      return he(t.type) && br(), ie(t), null;
    case 3:
      return r = t.stateNode, yn(), V(me), V(oe), zu(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (Er(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, Re !== null && (Zi(Re), Re = null))), Bi(e, t), ie(t), null;
    case 5:
      Pu(t);
      var l = Dt(nr.current);
      if (n = t.type, e !== null && t.stateNode != null) nc(e, t, n, r, l), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(x(166));
          return ie(t), null;
        }
        if (e = Dt(He.current), Er(t)) {
          r = t.stateNode, n = t.type;
          var i = t.memoizedProps;
          switch (r[Ve] = t, r[er] = i, e = (t.mode & 1) !== 0, n) {
            case "dialog":
              U("cancel", r), U("close", r);
              break;
            case "iframe":
            case "object":
            case "embed":
              U("load", r);
              break;
            case "video":
            case "audio":
              for (l = 0; l < Mn.length; l++) U(Mn[l], r);
              break;
            case "source":
              U("error", r);
              break;
            case "img":
            case "image":
            case "link":
              U(
                "error",
                r
              ), U("load", r);
              break;
            case "details":
              U("toggle", r);
              break;
            case "input":
              no(r, i), U("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!i.multiple }, U("invalid", r);
              break;
            case "textarea":
              lo(r, i), U("invalid", r);
          }
          hi(n, i), l = null;
          for (var u in i) if (i.hasOwnProperty(u)) {
            var o = i[u];
            u === "children" ? typeof o == "string" ? r.textContent !== o && (i.suppressHydrationWarning !== !0 && Sr(r.textContent, o, e), l = ["children", o]) : typeof o == "number" && r.textContent !== "" + o && (i.suppressHydrationWarning !== !0 && Sr(
              r.textContent,
              o,
              e
            ), l = ["children", "" + o]) : Wn.hasOwnProperty(u) && o != null && u === "onScroll" && U("scroll", r);
          }
          switch (n) {
            case "input":
              mr(r), ro(r, i, !0);
              break;
            case "textarea":
              mr(r), io(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof i.onClick == "function" && (r.onclick = qr);
          }
          r = l, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          u = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Ts(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = u.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = u.createElement(n, { is: r.is }) : (e = u.createElement(n), n === "select" && (u = e, r.multiple ? u.multiple = !0 : r.size && (u.size = r.size))) : e = u.createElementNS(e, n), e[Ve] = t, e[er] = r, tc(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (u = vi(n, r), n) {
              case "dialog":
                U("cancel", e), U("close", e), l = r;
                break;
              case "iframe":
              case "object":
              case "embed":
                U("load", e), l = r;
                break;
              case "video":
              case "audio":
                for (l = 0; l < Mn.length; l++) U(Mn[l], e);
                l = r;
                break;
              case "source":
                U("error", e), l = r;
                break;
              case "img":
              case "image":
              case "link":
                U(
                  "error",
                  e
                ), U("load", e), l = r;
                break;
              case "details":
                U("toggle", e), l = r;
                break;
              case "input":
                no(e, r), l = ci(e, r), U("invalid", e);
                break;
              case "option":
                l = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, l = Q({}, r, { value: void 0 }), U("invalid", e);
                break;
              case "textarea":
                lo(e, r), l = pi(e, r), U("invalid", e);
                break;
              default:
                l = r;
            }
            hi(n, l), o = l;
            for (i in o) if (o.hasOwnProperty(i)) {
              var s = o[i];
              i === "style" ? Ms(e, s) : i === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, s != null && Rs(e, s)) : i === "children" ? typeof s == "string" ? (n !== "textarea" || s !== "") && Qn(e, s) : typeof s == "number" && Qn(e, "" + s) : i !== "suppressContentEditableWarning" && i !== "suppressHydrationWarning" && i !== "autoFocus" && (Wn.hasOwnProperty(i) ? s != null && i === "onScroll" && U("scroll", e) : s != null && iu(e, i, s, u));
            }
            switch (n) {
              case "input":
                mr(e), ro(e, r, !1);
                break;
              case "textarea":
                mr(e), io(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + wt(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, i = r.value, i != null ? on(e, !!r.multiple, i, !1) : r.defaultValue != null && on(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof l.onClick == "function" && (e.onclick = qr);
            }
            switch (n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                r = !!r.autoFocus;
                break e;
              case "img":
                r = !0;
                break e;
              default:
                r = !1;
            }
          }
          r && (t.flags |= 4);
        }
        t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
      }
      return ie(t), null;
    case 6:
      if (e && t.stateNode != null) rc(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(x(166));
        if (n = Dt(nr.current), Dt(He.current), Er(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[Ve] = t, (i = r.nodeValue !== n) && (e = ke, e !== null)) switch (e.tag) {
            case 3:
              Sr(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && Sr(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          i && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[Ve] = t, t.stateNode = r;
      }
      return ie(t), null;
    case 13:
      if (V(H), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (B && ge !== null && t.mode & 1 && !(t.flags & 128)) wa(), hn(), t.flags |= 98560, i = !1;
        else if (i = Er(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!i) throw Error(x(318));
            if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(x(317));
            i[Ve] = t;
          } else hn(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          ie(t), i = !1;
        } else Re !== null && (Zi(Re), Re = null), i = !0;
        if (!i) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || H.current & 1 ? J === 0 && (J = 3) : Vu())), t.updateQueue !== null && (t.flags |= 4), ie(t), null);
    case 4:
      return yn(), Bi(e, t), e === null && qn(t.stateNode.containerInfo), ie(t), null;
    case 10:
      return Nu(t.type._context), ie(t), null;
    case 17:
      return he(t.type) && br(), ie(t), null;
    case 19:
      if (V(H), i = t.memoizedState, i === null) return ie(t), null;
      if (r = (t.flags & 128) !== 0, u = i.rendering, u === null) if (r) zn(i, !1);
      else {
        if (J !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (u = ul(e), u !== null) {
            for (t.flags |= 128, zn(i, !1), r = u.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) i = n, e = r, i.flags &= 14680066, u = i.alternate, u === null ? (i.childLanes = 0, i.lanes = e, i.child = null, i.subtreeFlags = 0, i.memoizedProps = null, i.memoizedState = null, i.updateQueue = null, i.dependencies = null, i.stateNode = null) : (i.childLanes = u.childLanes, i.lanes = u.lanes, i.child = u.child, i.subtreeFlags = 0, i.deletions = null, i.memoizedProps = u.memoizedProps, i.memoizedState = u.memoizedState, i.updateQueue = u.updateQueue, i.type = u.type, e = u.dependencies, i.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return A(H, H.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        i.tail !== null && Y() > kn && (t.flags |= 128, r = !0, zn(i, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = ul(u), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), zn(i, !0), i.tail === null && i.tailMode === "hidden" && !u.alternate && !B) return ie(t), null;
        } else 2 * Y() - i.renderingStartTime > kn && n !== 1073741824 && (t.flags |= 128, r = !0, zn(i, !1), t.lanes = 4194304);
        i.isBackwards ? (u.sibling = t.child, t.child = u) : (n = i.last, n !== null ? n.sibling = u : t.child = u, i.last = u);
      }
      return i.tail !== null ? (t = i.tail, i.rendering = t, i.tail = t.sibling, i.renderingStartTime = Y(), t.sibling = null, n = H.current, A(H, r ? n & 1 | 2 : n & 1), t) : (ie(t), null);
    case 22:
    case 23:
      return Uu(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? ye & 1073741824 && (ie(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : ie(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(x(156, t.tag));
}
function Md(e, t) {
  switch (xu(t), t.tag) {
    case 1:
      return he(t.type) && br(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return yn(), V(me), V(oe), zu(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return Pu(t), null;
    case 13:
      if (V(H), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(x(340));
        hn();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return V(H), null;
    case 4:
      return yn(), null;
    case 10:
      return Nu(t.type._context), null;
    case 22:
    case 23:
      return Uu(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var Cr = !1, ue = !1, Dd = typeof WeakSet == "function" ? WeakSet : Set, N = null;
function ln(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    K(e, t, r);
  }
  else n.current = null;
}
function Hi(e, t, n) {
  try {
    n();
  } catch (r) {
    K(e, t, r);
  }
}
var Xo = !1;
function Od(e, t) {
  if (Ci = Xr, e = sa(), gu(e)) {
    if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      n = (n = e.ownerDocument) && n.defaultView || window;
      var r = n.getSelection && n.getSelection();
      if (r && r.rangeCount !== 0) {
        n = r.anchorNode;
        var l = r.anchorOffset, i = r.focusNode;
        r = r.focusOffset;
        try {
          n.nodeType, i.nodeType;
        } catch {
          n = null;
          break e;
        }
        var u = 0, o = -1, s = -1, f = 0, y = 0, h = e, m = null;
        t: for (; ; ) {
          for (var g; h !== n || l !== 0 && h.nodeType !== 3 || (o = u + l), h !== i || r !== 0 && h.nodeType !== 3 || (s = u + r), h.nodeType === 3 && (u += h.nodeValue.length), (g = h.firstChild) !== null; )
            m = h, h = g;
          for (; ; ) {
            if (h === e) break t;
            if (m === n && ++f === l && (o = u), m === i && ++y === r && (s = u), (g = h.nextSibling) !== null) break;
            h = m, m = h.parentNode;
          }
          h = g;
        }
        n = o === -1 || s === -1 ? null : { start: o, end: s };
      } else n = null;
    }
    n = n || { start: 0, end: 0 };
  } else n = null;
  for (_i = { focusedElem: e, selectionRange: n }, Xr = !1, N = t; N !== null; ) if (t = N, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, N = e;
  else for (; N !== null; ) {
    t = N;
    try {
      var v = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (v !== null) {
            var w = v.memoizedProps, T = v.memoizedState, d = t.stateNode, c = d.getSnapshotBeforeUpdate(t.elementType === t.type ? w : Le(t.type, w), T);
            d.__reactInternalSnapshotBeforeUpdate = c;
          }
          break;
        case 3:
          var p = t.stateNode.containerInfo;
          p.nodeType === 1 ? p.textContent = "" : p.nodeType === 9 && p.documentElement && p.removeChild(p.documentElement);
          break;
        case 5:
        case 6:
        case 4:
        case 17:
          break;
        default:
          throw Error(x(163));
      }
    } catch (k) {
      K(t, t.return, k);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, N = e;
      break;
    }
    N = t.return;
  }
  return v = Xo, Xo = !1, v;
}
function Vn(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var l = r = r.next;
    do {
      if ((l.tag & e) === e) {
        var i = l.destroy;
        l.destroy = void 0, i !== void 0 && Hi(t, n, i);
      }
      l = l.next;
    } while (l !== r);
  }
}
function Nl(e, t) {
  if (t = t.updateQueue, t = t !== null ? t.lastEffect : null, t !== null) {
    var n = t = t.next;
    do {
      if ((n.tag & e) === e) {
        var r = n.create;
        n.destroy = r();
      }
      n = n.next;
    } while (n !== t);
  }
}
function Wi(e) {
  var t = e.ref;
  if (t !== null) {
    var n = e.stateNode;
    switch (e.tag) {
      case 5:
        e = n;
        break;
      default:
        e = n;
    }
    typeof t == "function" ? t(e) : t.current = e;
  }
}
function lc(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, lc(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[Ve], delete t[er], delete t[Li], delete t[gd], delete t[kd])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function ic(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function Zo(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || ic(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Qi(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = qr));
  else if (r !== 4 && (e = e.child, e !== null)) for (Qi(e, t, n), e = e.sibling; e !== null; ) Qi(e, t, n), e = e.sibling;
}
function Ki(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Ki(e, t, n), e = e.sibling; e !== null; ) Ki(e, t, n), e = e.sibling;
}
var ee = null, Te = !1;
function ut(e, t, n) {
  for (n = n.child; n !== null; ) uc(e, t, n), n = n.sibling;
}
function uc(e, t, n) {
  if (Be && typeof Be.onCommitFiberUnmount == "function") try {
    Be.onCommitFiberUnmount(vl, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      ue || ln(n, t);
    case 6:
      var r = ee, l = Te;
      ee = null, ut(e, t, n), ee = r, Te = l, ee !== null && (Te ? (e = ee, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : ee.removeChild(n.stateNode));
      break;
    case 18:
      ee !== null && (Te ? (e = ee, n = n.stateNode, e.nodeType === 8 ? Xl(e.parentNode, n) : e.nodeType === 1 && Xl(e, n), Xn(e)) : Xl(ee, n.stateNode));
      break;
    case 4:
      r = ee, l = Te, ee = n.stateNode.containerInfo, Te = !0, ut(e, t, n), ee = r, Te = l;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!ue && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        l = r = r.next;
        do {
          var i = l, u = i.destroy;
          i = i.tag, u !== void 0 && (i & 2 || i & 4) && Hi(n, t, u), l = l.next;
        } while (l !== r);
      }
      ut(e, t, n);
      break;
    case 1:
      if (!ue && (ln(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (o) {
        K(n, t, o);
      }
      ut(e, t, n);
      break;
    case 21:
      ut(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (ue = (r = ue) || n.memoizedState !== null, ut(e, t, n), ue = r) : ut(e, t, n);
      break;
    default:
      ut(e, t, n);
  }
}
function Jo(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new Dd()), t.forEach(function(r) {
      var l = Qd.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(l, l));
    });
  }
}
function ze(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var l = n[r];
    try {
      var i = e, u = t, o = u;
      e: for (; o !== null; ) {
        switch (o.tag) {
          case 5:
            ee = o.stateNode, Te = !1;
            break e;
          case 3:
            ee = o.stateNode.containerInfo, Te = !0;
            break e;
          case 4:
            ee = o.stateNode.containerInfo, Te = !0;
            break e;
        }
        o = o.return;
      }
      if (ee === null) throw Error(x(160));
      uc(i, u, l), ee = null, Te = !1;
      var s = l.alternate;
      s !== null && (s.return = null), l.return = null;
    } catch (f) {
      K(l, t, f);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) oc(t, e), t = t.sibling;
}
function oc(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (ze(t, e), Ae(e), r & 4) {
        try {
          Vn(3, e, e.return), Nl(3, e);
        } catch (w) {
          K(e, e.return, w);
        }
        try {
          Vn(5, e, e.return);
        } catch (w) {
          K(e, e.return, w);
        }
      }
      break;
    case 1:
      ze(t, e), Ae(e), r & 512 && n !== null && ln(n, n.return);
      break;
    case 5:
      if (ze(t, e), Ae(e), r & 512 && n !== null && ln(n, n.return), e.flags & 32) {
        var l = e.stateNode;
        try {
          Qn(l, "");
        } catch (w) {
          K(e, e.return, w);
        }
      }
      if (r & 4 && (l = e.stateNode, l != null)) {
        var i = e.memoizedProps, u = n !== null ? n.memoizedProps : i, o = e.type, s = e.updateQueue;
        if (e.updateQueue = null, s !== null) try {
          o === "input" && i.type === "radio" && i.name != null && zs(l, i), vi(o, u);
          var f = vi(o, i);
          for (u = 0; u < s.length; u += 2) {
            var y = s[u], h = s[u + 1];
            y === "style" ? Ms(l, h) : y === "dangerouslySetInnerHTML" ? Rs(l, h) : y === "children" ? Qn(l, h) : iu(l, y, h, f);
          }
          switch (o) {
            case "input":
              fi(l, i);
              break;
            case "textarea":
              Ls(l, i);
              break;
            case "select":
              var m = l._wrapperState.wasMultiple;
              l._wrapperState.wasMultiple = !!i.multiple;
              var g = i.value;
              g != null ? on(l, !!i.multiple, g, !1) : m !== !!i.multiple && (i.defaultValue != null ? on(
                l,
                !!i.multiple,
                i.defaultValue,
                !0
              ) : on(l, !!i.multiple, i.multiple ? [] : "", !1));
          }
          l[er] = i;
        } catch (w) {
          K(e, e.return, w);
        }
      }
      break;
    case 6:
      if (ze(t, e), Ae(e), r & 4) {
        if (e.stateNode === null) throw Error(x(162));
        l = e.stateNode, i = e.memoizedProps;
        try {
          l.nodeValue = i;
        } catch (w) {
          K(e, e.return, w);
        }
      }
      break;
    case 3:
      if (ze(t, e), Ae(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        Xn(t.containerInfo);
      } catch (w) {
        K(e, e.return, w);
      }
      break;
    case 4:
      ze(t, e), Ae(e);
      break;
    case 13:
      ze(t, e), Ae(e), l = e.child, l.flags & 8192 && (i = l.memoizedState !== null, l.stateNode.isHidden = i, !i || l.alternate !== null && l.alternate.memoizedState !== null || ($u = Y())), r & 4 && Jo(e);
      break;
    case 22:
      if (y = n !== null && n.memoizedState !== null, e.mode & 1 ? (ue = (f = ue) || y, ze(t, e), ue = f) : ze(t, e), Ae(e), r & 8192) {
        if (f = e.memoizedState !== null, (e.stateNode.isHidden = f) && !y && e.mode & 1) for (N = e, y = e.child; y !== null; ) {
          for (h = N = y; N !== null; ) {
            switch (m = N, g = m.child, m.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                Vn(4, m, m.return);
                break;
              case 1:
                ln(m, m.return);
                var v = m.stateNode;
                if (typeof v.componentWillUnmount == "function") {
                  r = m, n = m.return;
                  try {
                    t = r, v.props = t.memoizedProps, v.state = t.memoizedState, v.componentWillUnmount();
                  } catch (w) {
                    K(r, n, w);
                  }
                }
                break;
              case 5:
                ln(m, m.return);
                break;
              case 22:
                if (m.memoizedState !== null) {
                  bo(h);
                  continue;
                }
            }
            g !== null ? (g.return = m, N = g) : bo(h);
          }
          y = y.sibling;
        }
        e: for (y = null, h = e; ; ) {
          if (h.tag === 5) {
            if (y === null) {
              y = h;
              try {
                l = h.stateNode, f ? (i = l.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none") : (o = h.stateNode, s = h.memoizedProps.style, u = s != null && s.hasOwnProperty("display") ? s.display : null, o.style.display = Is("display", u));
              } catch (w) {
                K(e, e.return, w);
              }
            }
          } else if (h.tag === 6) {
            if (y === null) try {
              h.stateNode.nodeValue = f ? "" : h.memoizedProps;
            } catch (w) {
              K(e, e.return, w);
            }
          } else if ((h.tag !== 22 && h.tag !== 23 || h.memoizedState === null || h === e) && h.child !== null) {
            h.child.return = h, h = h.child;
            continue;
          }
          if (h === e) break e;
          for (; h.sibling === null; ) {
            if (h.return === null || h.return === e) break e;
            y === h && (y = null), h = h.return;
          }
          y === h && (y = null), h.sibling.return = h.return, h = h.sibling;
        }
      }
      break;
    case 19:
      ze(t, e), Ae(e), r & 4 && Jo(e);
      break;
    case 21:
      break;
    default:
      ze(
        t,
        e
      ), Ae(e);
  }
}
function Ae(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (ic(n)) {
            var r = n;
            break e;
          }
          n = n.return;
        }
        throw Error(x(160));
      }
      switch (r.tag) {
        case 5:
          var l = r.stateNode;
          r.flags & 32 && (Qn(l, ""), r.flags &= -33);
          var i = Zo(e);
          Ki(e, i, l);
          break;
        case 3:
        case 4:
          var u = r.stateNode.containerInfo, o = Zo(e);
          Qi(e, o, u);
          break;
        default:
          throw Error(x(161));
      }
    } catch (s) {
      K(e, e.return, s);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function Fd(e, t, n) {
  N = e, sc(e);
}
function sc(e, t, n) {
  for (var r = (e.mode & 1) !== 0; N !== null; ) {
    var l = N, i = l.child;
    if (l.tag === 22 && r) {
      var u = l.memoizedState !== null || Cr;
      if (!u) {
        var o = l.alternate, s = o !== null && o.memoizedState !== null || ue;
        o = Cr;
        var f = ue;
        if (Cr = u, (ue = s) && !f) for (N = l; N !== null; ) u = N, s = u.child, u.tag === 22 && u.memoizedState !== null ? es(l) : s !== null ? (s.return = u, N = s) : es(l);
        for (; i !== null; ) N = i, sc(i), i = i.sibling;
        N = l, Cr = o, ue = f;
      }
      qo(e);
    } else l.subtreeFlags & 8772 && i !== null ? (i.return = l, N = i) : qo(e);
  }
}
function qo(e) {
  for (; N !== null; ) {
    var t = N;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            ue || Nl(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !ue) if (n === null) r.componentDidMount();
            else {
              var l = t.elementType === t.type ? n.memoizedProps : Le(t.type, n.memoizedProps);
              r.componentDidUpdate(l, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var i = t.updateQueue;
            i !== null && Oo(t, i, r);
            break;
          case 3:
            var u = t.updateQueue;
            if (u !== null) {
              if (n = null, t.child !== null) switch (t.child.tag) {
                case 5:
                  n = t.child.stateNode;
                  break;
                case 1:
                  n = t.child.stateNode;
              }
              Oo(t, u, n);
            }
            break;
          case 5:
            var o = t.stateNode;
            if (n === null && t.flags & 4) {
              n = o;
              var s = t.memoizedProps;
              switch (t.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  s.autoFocus && n.focus();
                  break;
                case "img":
                  s.src && (n.src = s.src);
              }
            }
            break;
          case 6:
            break;
          case 4:
            break;
          case 12:
            break;
          case 13:
            if (t.memoizedState === null) {
              var f = t.alternate;
              if (f !== null) {
                var y = f.memoizedState;
                if (y !== null) {
                  var h = y.dehydrated;
                  h !== null && Xn(h);
                }
              }
            }
            break;
          case 19:
          case 17:
          case 21:
          case 22:
          case 23:
          case 25:
            break;
          default:
            throw Error(x(163));
        }
        ue || t.flags & 512 && Wi(t);
      } catch (m) {
        K(t, t.return, m);
      }
    }
    if (t === e) {
      N = null;
      break;
    }
    if (n = t.sibling, n !== null) {
      n.return = t.return, N = n;
      break;
    }
    N = t.return;
  }
}
function bo(e) {
  for (; N !== null; ) {
    var t = N;
    if (t === e) {
      N = null;
      break;
    }
    var n = t.sibling;
    if (n !== null) {
      n.return = t.return, N = n;
      break;
    }
    N = t.return;
  }
}
function es(e) {
  for (; N !== null; ) {
    var t = N;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            Nl(4, t);
          } catch (s) {
            K(t, n, s);
          }
          break;
        case 1:
          var r = t.stateNode;
          if (typeof r.componentDidMount == "function") {
            var l = t.return;
            try {
              r.componentDidMount();
            } catch (s) {
              K(t, l, s);
            }
          }
          var i = t.return;
          try {
            Wi(t);
          } catch (s) {
            K(t, i, s);
          }
          break;
        case 5:
          var u = t.return;
          try {
            Wi(t);
          } catch (s) {
            K(t, u, s);
          }
      }
    } catch (s) {
      K(t, t.return, s);
    }
    if (t === e) {
      N = null;
      break;
    }
    var o = t.sibling;
    if (o !== null) {
      o.return = t.return, N = o;
      break;
    }
    N = t.return;
  }
}
var $d = Math.ceil, al = rt.ReactCurrentDispatcher, Ou = rt.ReactCurrentOwner, Ce = rt.ReactCurrentBatchConfig, M = 0, b = null, X = null, te = 0, ye = 0, un = Nt(0), J = 0, ur = null, Vt = 0, jl = 0, Fu = 0, Bn = null, de = null, $u = 0, kn = 1 / 0, Ye = null, cl = !1, Gi = null, gt = null, _r = !1, dt = null, fl = 0, Hn = 0, Yi = null, Ur = -1, Vr = 0;
function ae() {
  return M & 6 ? Y() : Ur !== -1 ? Ur : Ur = Y();
}
function kt(e) {
  return e.mode & 1 ? M & 2 && te !== 0 ? te & -te : wd.transition !== null ? (Vr === 0 && (Vr = Ks()), Vr) : (e = O, e !== 0 || (e = window.event, e = e === void 0 ? 16 : bs(e.type)), e) : 1;
}
function Me(e, t, n, r) {
  if (50 < Hn) throw Hn = 0, Yi = null, Error(x(185));
  sr(e, n, r), (!(M & 2) || e !== b) && (e === b && (!(M & 2) && (jl |= n), J === 4 && ct(e, te)), ve(e, r), n === 1 && M === 0 && !(t.mode & 1) && (kn = Y() + 500, wl && jt()));
}
function ve(e, t) {
  var n = e.callbackNode;
  wf(e, t);
  var r = Yr(e, e === b ? te : 0);
  if (r === 0) n !== null && so(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && so(n), t === 1) e.tag === 0 ? xd(ts.bind(null, e)) : ga(ts.bind(null, e)), vd(function() {
      !(M & 6) && jt();
    }), n = null;
    else {
      switch (Gs(r)) {
        case 1:
          n = cu;
          break;
        case 4:
          n = Ws;
          break;
        case 16:
          n = Gr;
          break;
        case 536870912:
          n = Qs;
          break;
        default:
          n = Gr;
      }
      n = vc(n, ac.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function ac(e, t) {
  if (Ur = -1, Vr = 0, M & 6) throw Error(x(327));
  var n = e.callbackNode;
  if (dn() && e.callbackNode !== n) return null;
  var r = Yr(e, e === b ? te : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = dl(e, r);
  else {
    t = r;
    var l = M;
    M |= 2;
    var i = fc();
    (b !== e || te !== t) && (Ye = null, kn = Y() + 500, Ot(e, t));
    do
      try {
        Vd();
        break;
      } catch (o) {
        cc(e, o);
      }
    while (!0);
    Eu(), al.current = i, M = l, X !== null ? t = 0 : (b = null, te = 0, t = J);
  }
  if (t !== 0) {
    if (t === 2 && (l = wi(e), l !== 0 && (r = l, t = Xi(e, l))), t === 1) throw n = ur, Ot(e, 0), ct(e, r), ve(e, Y()), n;
    if (t === 6) ct(e, r);
    else {
      if (l = e.current.alternate, !(r & 30) && !Ad(l) && (t = dl(e, r), t === 2 && (i = wi(e), i !== 0 && (r = i, t = Xi(e, i))), t === 1)) throw n = ur, Ot(e, 0), ct(e, r), ve(e, Y()), n;
      switch (e.finishedWork = l, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(x(345));
        case 2:
          Rt(e, de, Ye);
          break;
        case 3:
          if (ct(e, r), (r & 130023424) === r && (t = $u + 500 - Y(), 10 < t)) {
            if (Yr(e, 0) !== 0) break;
            if (l = e.suspendedLanes, (l & r) !== r) {
              ae(), e.pingedLanes |= e.suspendedLanes & l;
              break;
            }
            e.timeoutHandle = zi(Rt.bind(null, e, de, Ye), t);
            break;
          }
          Rt(e, de, Ye);
          break;
        case 4:
          if (ct(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, l = -1; 0 < r; ) {
            var u = 31 - Ie(r);
            i = 1 << u, u = t[u], u > l && (l = u), r &= ~i;
          }
          if (r = l, r = Y() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * $d(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = zi(Rt.bind(null, e, de, Ye), r);
            break;
          }
          Rt(e, de, Ye);
          break;
        case 5:
          Rt(e, de, Ye);
          break;
        default:
          throw Error(x(329));
      }
    }
  }
  return ve(e, Y()), e.callbackNode === n ? ac.bind(null, e) : null;
}
function Xi(e, t) {
  var n = Bn;
  return e.current.memoizedState.isDehydrated && (Ot(e, t).flags |= 256), e = dl(e, t), e !== 2 && (t = de, de = n, t !== null && Zi(t)), e;
}
function Zi(e) {
  de === null ? de = e : de.push.apply(de, e);
}
function Ad(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var l = n[r], i = l.getSnapshot;
        l = l.value;
        try {
          if (!De(i(), l)) return !1;
        } catch {
          return !1;
        }
      }
    }
    if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
    else {
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return !0;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
  }
  return !0;
}
function ct(e, t) {
  for (t &= ~Fu, t &= ~jl, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - Ie(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function ts(e) {
  if (M & 6) throw Error(x(327));
  dn();
  var t = Yr(e, 0);
  if (!(t & 1)) return ve(e, Y()), null;
  var n = dl(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = wi(e);
    r !== 0 && (t = r, n = Xi(e, r));
  }
  if (n === 1) throw n = ur, Ot(e, 0), ct(e, t), ve(e, Y()), n;
  if (n === 6) throw Error(x(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, Rt(e, de, Ye), ve(e, Y()), null;
}
function Au(e, t) {
  var n = M;
  M |= 1;
  try {
    return e(t);
  } finally {
    M = n, M === 0 && (kn = Y() + 500, wl && jt());
  }
}
function Bt(e) {
  dt !== null && dt.tag === 0 && !(M & 6) && dn();
  var t = M;
  M |= 1;
  var n = Ce.transition, r = O;
  try {
    if (Ce.transition = null, O = 1, e) return e();
  } finally {
    O = r, Ce.transition = n, M = t, !(M & 6) && jt();
  }
}
function Uu() {
  ye = un.current, V(un);
}
function Ot(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, hd(n)), X !== null) for (n = X.return; n !== null; ) {
    var r = n;
    switch (xu(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && br();
        break;
      case 3:
        yn(), V(me), V(oe), zu();
        break;
      case 5:
        Pu(r);
        break;
      case 4:
        yn();
        break;
      case 13:
        V(H);
        break;
      case 19:
        V(H);
        break;
      case 10:
        Nu(r.type._context);
        break;
      case 22:
      case 23:
        Uu();
    }
    n = n.return;
  }
  if (b = e, X = e = xt(e.current, null), te = ye = t, J = 0, ur = null, Fu = jl = Vt = 0, de = Bn = null, Mt !== null) {
    for (t = 0; t < Mt.length; t++) if (n = Mt[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var l = r.next, i = n.pending;
      if (i !== null) {
        var u = i.next;
        i.next = l, r.next = u;
      }
      n.pending = r;
    }
    Mt = null;
  }
  return e;
}
function cc(e, t) {
  do {
    var n = X;
    try {
      if (Eu(), Fr.current = sl, ol) {
        for (var r = W.memoizedState; r !== null; ) {
          var l = r.queue;
          l !== null && (l.pending = null), r = r.next;
        }
        ol = !1;
      }
      if (Ut = 0, q = Z = W = null, Un = !1, rr = 0, Ou.current = null, n === null || n.return === null) {
        J = 1, ur = t, X = null;
        break;
      }
      e: {
        var i = e, u = n.return, o = n, s = t;
        if (t = te, o.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
          var f = s, y = o, h = y.tag;
          if (!(y.mode & 1) && (h === 0 || h === 11 || h === 15)) {
            var m = y.alternate;
            m ? (y.updateQueue = m.updateQueue, y.memoizedState = m.memoizedState, y.lanes = m.lanes) : (y.updateQueue = null, y.memoizedState = null);
          }
          var g = Bo(u);
          if (g !== null) {
            g.flags &= -257, Ho(g, u, o, i, t), g.mode & 1 && Vo(i, f, t), t = g, s = f;
            var v = t.updateQueue;
            if (v === null) {
              var w = /* @__PURE__ */ new Set();
              w.add(s), t.updateQueue = w;
            } else v.add(s);
            break e;
          } else {
            if (!(t & 1)) {
              Vo(i, f, t), Vu();
              break e;
            }
            s = Error(x(426));
          }
        } else if (B && o.mode & 1) {
          var T = Bo(u);
          if (T !== null) {
            !(T.flags & 65536) && (T.flags |= 256), Ho(T, u, o, i, t), wu(gn(s, o));
            break e;
          }
        }
        i = s = gn(s, o), J !== 4 && (J = 2), Bn === null ? Bn = [i] : Bn.push(i), i = u;
        do {
          switch (i.tag) {
            case 3:
              i.flags |= 65536, t &= -t, i.lanes |= t;
              var d = Ga(i, s, t);
              Do(i, d);
              break e;
            case 1:
              o = s;
              var c = i.type, p = i.stateNode;
              if (!(i.flags & 128) && (typeof c.getDerivedStateFromError == "function" || p !== null && typeof p.componentDidCatch == "function" && (gt === null || !gt.has(p)))) {
                i.flags |= 65536, t &= -t, i.lanes |= t;
                var k = Ya(i, o, t);
                Do(i, k);
                break e;
              }
          }
          i = i.return;
        } while (i !== null);
      }
      pc(n);
    } catch (E) {
      t = E, X === n && n !== null && (X = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function fc() {
  var e = al.current;
  return al.current = sl, e === null ? sl : e;
}
function Vu() {
  (J === 0 || J === 3 || J === 2) && (J = 4), b === null || !(Vt & 268435455) && !(jl & 268435455) || ct(b, te);
}
function dl(e, t) {
  var n = M;
  M |= 2;
  var r = fc();
  (b !== e || te !== t) && (Ye = null, Ot(e, t));
  do
    try {
      Ud();
      break;
    } catch (l) {
      cc(e, l);
    }
  while (!0);
  if (Eu(), M = n, al.current = r, X !== null) throw Error(x(261));
  return b = null, te = 0, J;
}
function Ud() {
  for (; X !== null; ) dc(X);
}
function Vd() {
  for (; X !== null && !df(); ) dc(X);
}
function dc(e) {
  var t = hc(e.alternate, e, ye);
  e.memoizedProps = e.pendingProps, t === null ? pc(e) : X = t, Ou.current = null;
}
function pc(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = Md(n, t), n !== null) {
        n.flags &= 32767, X = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        J = 6, X = null;
        return;
      }
    } else if (n = Id(n, t, ye), n !== null) {
      X = n;
      return;
    }
    if (t = t.sibling, t !== null) {
      X = t;
      return;
    }
    X = t = e;
  } while (t !== null);
  J === 0 && (J = 5);
}
function Rt(e, t, n) {
  var r = O, l = Ce.transition;
  try {
    Ce.transition = null, O = 1, Bd(e, t, n, r);
  } finally {
    Ce.transition = l, O = r;
  }
  return null;
}
function Bd(e, t, n, r) {
  do
    dn();
  while (dt !== null);
  if (M & 6) throw Error(x(327));
  n = e.finishedWork;
  var l = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(x(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var i = n.lanes | n.childLanes;
  if (Sf(e, i), e === b && (X = b = null, te = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || _r || (_r = !0, vc(Gr, function() {
    return dn(), null;
  })), i = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || i) {
    i = Ce.transition, Ce.transition = null;
    var u = O;
    O = 1;
    var o = M;
    M |= 4, Ou.current = null, Od(e, n), oc(n, e), sd(_i), Xr = !!Ci, _i = Ci = null, e.current = n, Fd(n), pf(), M = o, O = u, Ce.transition = i;
  } else e.current = n;
  if (_r && (_r = !1, dt = e, fl = l), i = e.pendingLanes, i === 0 && (gt = null), vf(n.stateNode), ve(e, Y()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) l = t[n], r(l.value, { componentStack: l.stack, digest: l.digest });
  if (cl) throw cl = !1, e = Gi, Gi = null, e;
  return fl & 1 && e.tag !== 0 && dn(), i = e.pendingLanes, i & 1 ? e === Yi ? Hn++ : (Hn = 0, Yi = e) : Hn = 0, jt(), null;
}
function dn() {
  if (dt !== null) {
    var e = Gs(fl), t = Ce.transition, n = O;
    try {
      if (Ce.transition = null, O = 16 > e ? 16 : e, dt === null) var r = !1;
      else {
        if (e = dt, dt = null, fl = 0, M & 6) throw Error(x(331));
        var l = M;
        for (M |= 4, N = e.current; N !== null; ) {
          var i = N, u = i.child;
          if (N.flags & 16) {
            var o = i.deletions;
            if (o !== null) {
              for (var s = 0; s < o.length; s++) {
                var f = o[s];
                for (N = f; N !== null; ) {
                  var y = N;
                  switch (y.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Vn(8, y, i);
                  }
                  var h = y.child;
                  if (h !== null) h.return = y, N = h;
                  else for (; N !== null; ) {
                    y = N;
                    var m = y.sibling, g = y.return;
                    if (lc(y), y === f) {
                      N = null;
                      break;
                    }
                    if (m !== null) {
                      m.return = g, N = m;
                      break;
                    }
                    N = g;
                  }
                }
              }
              var v = i.alternate;
              if (v !== null) {
                var w = v.child;
                if (w !== null) {
                  v.child = null;
                  do {
                    var T = w.sibling;
                    w.sibling = null, w = T;
                  } while (w !== null);
                }
              }
              N = i;
            }
          }
          if (i.subtreeFlags & 2064 && u !== null) u.return = i, N = u;
          else e: for (; N !== null; ) {
            if (i = N, i.flags & 2048) switch (i.tag) {
              case 0:
              case 11:
              case 15:
                Vn(9, i, i.return);
            }
            var d = i.sibling;
            if (d !== null) {
              d.return = i.return, N = d;
              break e;
            }
            N = i.return;
          }
        }
        var c = e.current;
        for (N = c; N !== null; ) {
          u = N;
          var p = u.child;
          if (u.subtreeFlags & 2064 && p !== null) p.return = u, N = p;
          else e: for (u = c; N !== null; ) {
            if (o = N, o.flags & 2048) try {
              switch (o.tag) {
                case 0:
                case 11:
                case 15:
                  Nl(9, o);
              }
            } catch (E) {
              K(o, o.return, E);
            }
            if (o === u) {
              N = null;
              break e;
            }
            var k = o.sibling;
            if (k !== null) {
              k.return = o.return, N = k;
              break e;
            }
            N = o.return;
          }
        }
        if (M = l, jt(), Be && typeof Be.onPostCommitFiberRoot == "function") try {
          Be.onPostCommitFiberRoot(vl, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      O = n, Ce.transition = t;
    }
  }
  return !1;
}
function ns(e, t, n) {
  t = gn(n, t), t = Ga(e, t, 1), e = yt(e, t, 1), t = ae(), e !== null && (sr(e, 1, t), ve(e, t));
}
function K(e, t, n) {
  if (e.tag === 3) ns(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      ns(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (gt === null || !gt.has(r))) {
        e = gn(n, e), e = Ya(t, e, 1), t = yt(t, e, 1), e = ae(), t !== null && (sr(t, 1, e), ve(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function Hd(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = ae(), e.pingedLanes |= e.suspendedLanes & n, b === e && (te & n) === n && (J === 4 || J === 3 && (te & 130023424) === te && 500 > Y() - $u ? Ot(e, 0) : Fu |= n), ve(e, t);
}
function mc(e, t) {
  t === 0 && (e.mode & 1 ? (t = yr, yr <<= 1, !(yr & 130023424) && (yr = 4194304)) : t = 1);
  var n = ae();
  e = tt(e, t), e !== null && (sr(e, t, n), ve(e, n));
}
function Wd(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), mc(e, n);
}
function Qd(e, t) {
  var n = 0;
  switch (e.tag) {
    case 13:
      var r = e.stateNode, l = e.memoizedState;
      l !== null && (n = l.retryLane);
      break;
    case 19:
      r = e.stateNode;
      break;
    default:
      throw Error(x(314));
  }
  r !== null && r.delete(t), mc(e, n);
}
var hc;
hc = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || me.current) pe = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return pe = !1, Rd(e, t, n);
    pe = !!(e.flags & 131072);
  }
  else pe = !1, B && t.flags & 1048576 && ka(t, nl, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      Ar(e, t), e = t.pendingProps;
      var l = mn(t, oe.current);
      fn(t, n), l = Tu(null, t, r, e, l, n);
      var i = Ru();
      return t.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, he(r) ? (i = !0, el(t)) : i = !1, t.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, Cu(t), l.updater = El, t.stateNode = l, l._reactInternals = t, Oi(t, r, e, n), t = Ai(null, t, r, !0, i, n)) : (t.tag = 0, B && i && ku(t), se(null, t, l, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (Ar(e, t), e = t.pendingProps, l = r._init, r = l(r._payload), t.type = r, l = t.tag = Gd(r), e = Le(r, e), l) {
          case 0:
            t = $i(null, t, r, e, n);
            break e;
          case 1:
            t = Ko(null, t, r, e, n);
            break e;
          case 11:
            t = Wo(null, t, r, e, n);
            break e;
          case 14:
            t = Qo(null, t, r, Le(r.type, e), n);
            break e;
        }
        throw Error(x(
          306,
          r,
          ""
        ));
      }
      return t;
    case 0:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : Le(r, l), $i(e, t, r, l, n);
    case 1:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : Le(r, l), Ko(e, t, r, l, n);
    case 3:
      e: {
        if (qa(t), e === null) throw Error(x(387));
        r = t.pendingProps, i = t.memoizedState, l = i.element, ja(e, t), il(t, r, null, n);
        var u = t.memoizedState;
        if (r = u.element, i.isDehydrated) if (i = { element: r, isDehydrated: !1, cache: u.cache, pendingSuspenseBoundaries: u.pendingSuspenseBoundaries, transitions: u.transitions }, t.updateQueue.baseState = i, t.memoizedState = i, t.flags & 256) {
          l = gn(Error(x(423)), t), t = Go(e, t, r, n, l);
          break e;
        } else if (r !== l) {
          l = gn(Error(x(424)), t), t = Go(e, t, r, n, l);
          break e;
        } else for (ge = vt(t.stateNode.containerInfo.firstChild), ke = t, B = !0, Re = null, n = Ea(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (hn(), r === l) {
            t = nt(e, t, n);
            break e;
          }
          se(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return Ca(t), e === null && Ii(t), r = t.type, l = t.pendingProps, i = e !== null ? e.memoizedProps : null, u = l.children, Pi(r, l) ? u = null : i !== null && Pi(r, i) && (t.flags |= 32), Ja(e, t), se(e, t, u, n), t.child;
    case 6:
      return e === null && Ii(t), null;
    case 13:
      return ba(e, t, n);
    case 4:
      return _u(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = vn(t, null, r, n) : se(e, t, r, n), t.child;
    case 11:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : Le(r, l), Wo(e, t, r, l, n);
    case 7:
      return se(e, t, t.pendingProps, n), t.child;
    case 8:
      return se(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return se(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, l = t.pendingProps, i = t.memoizedProps, u = l.value, A(rl, r._currentValue), r._currentValue = u, i !== null) if (De(i.value, u)) {
          if (i.children === l.children && !me.current) {
            t = nt(e, t, n);
            break e;
          }
        } else for (i = t.child, i !== null && (i.return = t); i !== null; ) {
          var o = i.dependencies;
          if (o !== null) {
            u = i.child;
            for (var s = o.firstContext; s !== null; ) {
              if (s.context === r) {
                if (i.tag === 1) {
                  s = qe(-1, n & -n), s.tag = 2;
                  var f = i.updateQueue;
                  if (f !== null) {
                    f = f.shared;
                    var y = f.pending;
                    y === null ? s.next = s : (s.next = y.next, y.next = s), f.pending = s;
                  }
                }
                i.lanes |= n, s = i.alternate, s !== null && (s.lanes |= n), Mi(
                  i.return,
                  n,
                  t
                ), o.lanes |= n;
                break;
              }
              s = s.next;
            }
          } else if (i.tag === 10) u = i.type === t.type ? null : i.child;
          else if (i.tag === 18) {
            if (u = i.return, u === null) throw Error(x(341));
            u.lanes |= n, o = u.alternate, o !== null && (o.lanes |= n), Mi(u, n, t), u = i.sibling;
          } else u = i.child;
          if (u !== null) u.return = i;
          else for (u = i; u !== null; ) {
            if (u === t) {
              u = null;
              break;
            }
            if (i = u.sibling, i !== null) {
              i.return = u.return, u = i;
              break;
            }
            u = u.return;
          }
          i = u;
        }
        se(e, t, l.children, n), t = t.child;
      }
      return t;
    case 9:
      return l = t.type, r = t.pendingProps.children, fn(t, n), l = _e(l), r = r(l), t.flags |= 1, se(e, t, r, n), t.child;
    case 14:
      return r = t.type, l = Le(r, t.pendingProps), l = Le(r.type, l), Qo(e, t, r, l, n);
    case 15:
      return Xa(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : Le(r, l), Ar(e, t), t.tag = 1, he(r) ? (e = !0, el(t)) : e = !1, fn(t, n), Ka(t, r, l), Oi(t, r, l, n), Ai(null, t, r, !0, e, n);
    case 19:
      return ec(e, t, n);
    case 22:
      return Za(e, t, n);
  }
  throw Error(x(156, t.tag));
};
function vc(e, t) {
  return Hs(e, t);
}
function Kd(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function je(e, t, n, r) {
  return new Kd(e, t, n, r);
}
function Bu(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function Gd(e) {
  if (typeof e == "function") return Bu(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === ou) return 11;
    if (e === su) return 14;
  }
  return 2;
}
function xt(e, t) {
  var n = e.alternate;
  return n === null ? (n = je(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function Br(e, t, n, r, l, i) {
  var u = 2;
  if (r = e, typeof e == "function") Bu(e) && (u = 1);
  else if (typeof e == "string") u = 5;
  else e: switch (e) {
    case Xt:
      return Ft(n.children, l, i, t);
    case uu:
      u = 8, l |= 8;
      break;
    case ui:
      return e = je(12, n, t, l | 2), e.elementType = ui, e.lanes = i, e;
    case oi:
      return e = je(13, n, t, l), e.elementType = oi, e.lanes = i, e;
    case si:
      return e = je(19, n, t, l), e.elementType = si, e.lanes = i, e;
    case Cs:
      return Cl(n, l, i, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case Ns:
          u = 10;
          break e;
        case js:
          u = 9;
          break e;
        case ou:
          u = 11;
          break e;
        case su:
          u = 14;
          break e;
        case ot:
          u = 16, r = null;
          break e;
      }
      throw Error(x(130, e == null ? e : typeof e, ""));
  }
  return t = je(u, n, t, l), t.elementType = e, t.type = r, t.lanes = i, t;
}
function Ft(e, t, n, r) {
  return e = je(7, e, r, t), e.lanes = n, e;
}
function Cl(e, t, n, r) {
  return e = je(22, e, r, t), e.elementType = Cs, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function ri(e, t, n) {
  return e = je(6, e, null, t), e.lanes = n, e;
}
function li(e, t, n) {
  return t = je(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function Yd(e, t, n, r, l) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = $l(0), this.expirationTimes = $l(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = $l(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
}
function Hu(e, t, n, r, l, i, u, o, s) {
  return e = new Yd(e, t, n, o, s), t === 1 ? (t = 1, i === !0 && (t |= 8)) : t = 0, i = je(3, null, null, t), e.current = i, i.stateNode = e, i.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Cu(i), e;
}
function Xd(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Yt, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function yc(e) {
  if (!e) return St;
  e = e._reactInternals;
  e: {
    if (Wt(e) !== e || e.tag !== 1) throw Error(x(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if (he(t.type)) {
            t = t.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      t = t.return;
    } while (t !== null);
    throw Error(x(171));
  }
  if (e.tag === 1) {
    var n = e.type;
    if (he(n)) return ya(e, n, t);
  }
  return t;
}
function gc(e, t, n, r, l, i, u, o, s) {
  return e = Hu(n, r, !0, e, l, i, u, o, s), e.context = yc(null), n = e.current, r = ae(), l = kt(n), i = qe(r, l), i.callback = t ?? null, yt(n, i, l), e.current.lanes = l, sr(e, l, r), ve(e, r), e;
}
function _l(e, t, n, r) {
  var l = t.current, i = ae(), u = kt(l);
  return n = yc(n), t.context === null ? t.context = n : t.pendingContext = n, t = qe(i, u), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = yt(l, t, u), e !== null && (Me(e, l, u, i), Or(e, l, u)), u;
}
function pl(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function rs(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function Wu(e, t) {
  rs(e, t), (e = e.alternate) && rs(e, t);
}
function Zd() {
  return null;
}
var kc = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function Qu(e) {
  this._internalRoot = e;
}
Pl.prototype.render = Qu.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(x(409));
  _l(e, t, null, null);
};
Pl.prototype.unmount = Qu.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Bt(function() {
      _l(null, e, null, null);
    }), t[et] = null;
  }
};
function Pl(e) {
  this._internalRoot = e;
}
Pl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = Zs();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < at.length && t !== 0 && t < at[n].priority; n++) ;
    at.splice(n, 0, e), n === 0 && qs(e);
  }
};
function Ku(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function zl(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function ls() {
}
function Jd(e, t, n, r, l) {
  if (l) {
    if (typeof r == "function") {
      var i = r;
      r = function() {
        var f = pl(u);
        i.call(f);
      };
    }
    var u = gc(t, r, e, 0, null, !1, !1, "", ls);
    return e._reactRootContainer = u, e[et] = u.current, qn(e.nodeType === 8 ? e.parentNode : e), Bt(), u;
  }
  for (; l = e.lastChild; ) e.removeChild(l);
  if (typeof r == "function") {
    var o = r;
    r = function() {
      var f = pl(s);
      o.call(f);
    };
  }
  var s = Hu(e, 0, !1, null, null, !1, !1, "", ls);
  return e._reactRootContainer = s, e[et] = s.current, qn(e.nodeType === 8 ? e.parentNode : e), Bt(function() {
    _l(t, s, n, r);
  }), s;
}
function Ll(e, t, n, r, l) {
  var i = n._reactRootContainer;
  if (i) {
    var u = i;
    if (typeof l == "function") {
      var o = l;
      l = function() {
        var s = pl(u);
        o.call(s);
      };
    }
    _l(t, u, e, l);
  } else u = Jd(n, t, e, l, r);
  return pl(u);
}
Ys = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = In(t.pendingLanes);
        n !== 0 && (fu(t, n | 1), ve(t, Y()), !(M & 6) && (kn = Y() + 500, jt()));
      }
      break;
    case 13:
      Bt(function() {
        var r = tt(e, 1);
        if (r !== null) {
          var l = ae();
          Me(r, e, 1, l);
        }
      }), Wu(e, 1);
  }
};
du = function(e) {
  if (e.tag === 13) {
    var t = tt(e, 134217728);
    if (t !== null) {
      var n = ae();
      Me(t, e, 134217728, n);
    }
    Wu(e, 134217728);
  }
};
Xs = function(e) {
  if (e.tag === 13) {
    var t = kt(e), n = tt(e, t);
    if (n !== null) {
      var r = ae();
      Me(n, e, t, r);
    }
    Wu(e, t);
  }
};
Zs = function() {
  return O;
};
Js = function(e, t) {
  var n = O;
  try {
    return O = e, t();
  } finally {
    O = n;
  }
};
gi = function(e, t, n) {
  switch (t) {
    case "input":
      if (fi(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var l = xl(r);
            if (!l) throw Error(x(90));
            Ps(r), fi(r, l);
          }
        }
      }
      break;
    case "textarea":
      Ls(e, n);
      break;
    case "select":
      t = n.value, t != null && on(e, !!n.multiple, t, !1);
  }
};
Fs = Au;
$s = Bt;
var qd = { usingClientEntryPoint: !1, Events: [cr, bt, xl, Ds, Os, Au] }, Ln = { findFiberByHostInstance: It, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, bd = { bundleType: Ln.bundleType, version: Ln.version, rendererPackageName: Ln.rendererPackageName, rendererConfig: Ln.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: rt.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = Vs(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: Ln.findFiberByHostInstance || Zd, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var Pr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!Pr.isDisabled && Pr.supportsFiber) try {
    vl = Pr.inject(bd), Be = Pr;
  } catch {
  }
}
we.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = qd;
we.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!Ku(t)) throw Error(x(200));
  return Xd(e, t, null, n);
};
we.createRoot = function(e, t) {
  if (!Ku(e)) throw Error(x(299));
  var n = !1, r = "", l = kc;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (l = t.onRecoverableError)), t = Hu(e, 1, !1, null, null, n, !1, r, l), e[et] = t.current, qn(e.nodeType === 8 ? e.parentNode : e), new Qu(t);
};
we.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(x(188)) : (e = Object.keys(e).join(","), Error(x(268, e)));
  return e = Vs(t), e = e === null ? null : e.stateNode, e;
};
we.flushSync = function(e) {
  return Bt(e);
};
we.hydrate = function(e, t, n) {
  if (!zl(t)) throw Error(x(200));
  return Ll(null, e, t, !0, n);
};
we.hydrateRoot = function(e, t, n) {
  if (!Ku(e)) throw Error(x(405));
  var r = n != null && n.hydratedSources || null, l = !1, i = "", u = kc;
  if (n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onRecoverableError !== void 0 && (u = n.onRecoverableError)), t = gc(t, null, e, 1, n ?? null, l, !1, i, u), e[et] = t.current, qn(e), r) for (e = 0; e < r.length; e++) n = r[e], l = n._getVersion, l = l(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, l] : t.mutableSourceEagerHydrationData.push(
    n,
    l
  );
  return new Pl(t);
};
we.render = function(e, t, n) {
  if (!zl(t)) throw Error(x(200));
  return Ll(null, e, t, !1, n);
};
we.unmountComponentAtNode = function(e) {
  if (!zl(e)) throw Error(x(40));
  return e._reactRootContainer ? (Bt(function() {
    Ll(null, null, e, !1, function() {
      e._reactRootContainer = null, e[et] = null;
    });
  }), !0) : !1;
};
we.unstable_batchedUpdates = Au;
we.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!zl(n)) throw Error(x(200));
  if (e == null || e._reactInternals === void 0) throw Error(x(38));
  return Ll(e, t, n, !1, r);
};
we.version = "18.3.1-next-f1338f8080-20240426";
function xc() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(xc);
    } catch (e) {
      console.error(e);
    }
}
xc(), xs.exports = we;
var ep = xs.exports, wc, is = ep;
wc = is.createRoot, is.hydrateRoot;
let Sc = "", Ji = null, Hr = null;
function tp(e) {
  e.base !== void 0 && (Sc = (e.base ?? "").replace(/\/+$/, "")), e.token !== void 0 && (Ji = e.token ? e.token : null), e.onUnauthorized !== void 0 && (Hr = e.onUnauthorized);
}
class Gu extends Error {
  constructor(t = Ec) {
    super(t), this.name = "UnauthorizedError";
  }
}
function Tl() {
  try {
    Hr == null || Hr();
  } catch {
  }
}
function Qt() {
  return Ji ? { Authorization: `Bearer ${Ji}` } : {};
}
function Kt(e) {
  return `${Sc}${e}`;
}
const Ec = "Authentification requise : la session n’est pas reconnue";
async function Rl(e) {
  if (e.status === 401)
    throw Tl(), new Gu();
  if (!e.ok)
    throw new Error(`HTTP ${e.status} ${e.statusText}`);
  return e.json();
}
async function np(e) {
  const t = await fetch(Kt(`/api/analyses/${encodeURIComponent(e)}`), {
    method: "POST",
    headers: Qt()
  });
  return Rl(t);
}
async function rp(e) {
  const t = await fetch(Kt(`/api/analyses/${encodeURIComponent(e)}`), {
    headers: Qt()
  });
  return t.status === 404 ? null : Rl(t);
}
async function lp(e) {
  const t = await fetch(Kt(`/api/reports/${encodeURIComponent(e)}`), {
    headers: Qt()
  });
  return t.status === 404 ? null : Rl(t);
}
async function us(e) {
  const t = await fetch(Kt(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    method: "POST",
    headers: Qt()
  });
  return Rl(t);
}
async function ip(e) {
  const t = await fetch(Kt(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    headers: Qt()
  });
  return t.status === 401 ? (Tl(), !1) : t.ok ? (t.headers.get("content-type") ?? "").includes("application/pdf") : !1;
}
async function up(e) {
  const t = await fetch(Kt(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    headers: Qt()
  });
  if (t.status === 401)
    throw Tl(), new Gu();
  if (!t.ok)
    throw new Error(`HTTP ${t.status} ${t.statusText}`);
  const n = await t.blob(), r = URL.createObjectURL(n), l = document.createElement("a");
  l.href = r, l.download = `report-${e}.pdf`, document.body.appendChild(l), l.click(), l.remove(), URL.revokeObjectURL(r);
}
async function op(e, t, n, r) {
  let l;
  try {
    l = await fetch(Kt(`/api/analyses/${encodeURIComponent(e)}/chat`), {
      method: "POST",
      headers: { ...Qt(), "Content-Type": "application/json" },
      body: JSON.stringify({ message: t, history: n })
    });
  } catch {
    r.onError("Connexion à l'API impossible");
    return;
  }
  if (l.status === 401) {
    Tl(), r.onError(Ec);
    return;
  }
  if (l.status === 404) {
    r.onError("Analyse introuvable");
    return;
  }
  if (l.status === 400) {
    r.onError("Message vide");
    return;
  }
  if (!l.ok || !l.body) {
    r.onError(`HTTP ${l.status} ${l.statusText}`);
    return;
  }
  const i = l.body.getReader(), u = new TextDecoder();
  let o = "", s = null;
  try {
    for (; ; ) {
      const { done: f, value: y } = await i.read();
      if (f) break;
      o += u.decode(y, { stream: !0 });
      let h;
      for (; (h = o.indexOf(`

`)) >= 0; ) {
        const m = o.slice(0, h);
        o = o.slice(h + 2);
        const g = sp(m);
        g.type === "token" ? r.onToken(g.token) : g.type === "done" ? s = "done" : g.type === "error" && (r.onError(g.message), s = "error");
      }
    }
  } catch {
    r.onError("Flux interrompu");
    return;
  }
  s === "done" ? r.onDone() : s === null && r.onError("Flux interrompu");
}
function sp(e) {
  let t = "", n = "";
  for (const r of e.split(`
`))
    r.startsWith("event:") ? t = r.slice(6).trim() : r.startsWith("data:") && (n += r.slice(5).trim());
  if (!t && !n) return { type: "ignore" };
  if (t === "token")
    try {
      return { type: "token", token: JSON.parse(n || "{}").t ?? "" };
    } catch {
      return { type: "token", token: n };
    }
  if (t === "done") return { type: "done" };
  if (t === "error")
    try {
      return { type: "error", message: JSON.parse(n || "{}").message ?? "Erreur" };
    } catch {
      return { type: "error", message: n || "Erreur" };
    }
  return { type: "ignore" };
}
function We({ size: e = 16, ...t } = {}) {
  return {
    width: e,
    height: e,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": !0,
    focusable: !1,
    ...t
  };
}
function ap(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We({ ...e, size: e.size ?? 22 }), children: [
    /* @__PURE__ */ a.jsx("path", { d: "M12 3 4.5 5.8v6.1c0 4.6 3.1 8 7.5 9.1 4.4-1.1 7.5-4.5 7.5-9.1V5.8L12 3Z" }),
    /* @__PURE__ */ a.jsx("path", { d: "m8.8 12.2 2.4 2.4 4.4-4.8" })
  ] });
}
function Nc(e) {
  return /* @__PURE__ */ a.jsx("svg", { ...We(e), children: /* @__PURE__ */ a.jsx("path", { d: "M7 4.5v15l12-7.5-12-7.5Z", fill: "currentColor", stroke: "none" }) });
}
function jc(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("path", { d: "M12 3v11" }),
    /* @__PURE__ */ a.jsx("path", { d: "m7.5 10 4.5 4.5L16.5 10" }),
    /* @__PURE__ */ a.jsx("path", { d: "M4.5 19.5h15" })
  ] });
}
function cp(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ a.jsx("path", { d: "M12 7.5V12l3 2" })
  ] });
}
function fp(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("path", { d: "M12 3 4 7v10l8 4 8-4V7l-8-4Z" }),
    /* @__PURE__ */ a.jsx("path", { d: "M4 7l8 4 8-4" }),
    /* @__PURE__ */ a.jsx("path", { d: "M12 11v10" })
  ] });
}
function qi(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "12", r: "4.5" }),
    /* @__PURE__ */ a.jsx("path", { d: "M12 12 18 6" }),
    /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "12", r: "1", fill: "currentColor", stroke: "none" })
  ] });
}
function Cc(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("path", { d: "M12 3.5 13.8 9 19.5 10.8 13.8 12.6 12 18.2 10.2 12.6 4.5 10.8 10.2 9 12 3.5Z" }),
    /* @__PURE__ */ a.jsx("path", { d: "M18.5 16.5 19.3 19l2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8.8-2.5Z" })
  ] });
}
function Yu(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("path", { d: "M12 4 2.8 20h18.4L12 4Z" }),
    /* @__PURE__ */ a.jsx("path", { d: "M12 10v4.5" }),
    /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "17.4", r: "1", fill: "currentColor", stroke: "none" })
  ] });
}
function _c(e) {
  return /* @__PURE__ */ a.jsx("svg", { ...We(e), children: /* @__PURE__ */ a.jsx("path", { d: "m5 12.5 4.5 4.5L19 7" }) });
}
function dp(e) {
  return /* @__PURE__ */ a.jsxs("svg", { ...We(e), children: [
    /* @__PURE__ */ a.jsx("path", { d: "m5 7 5 5-5 5" }),
    /* @__PURE__ */ a.jsx("path", { d: "M12.5 17.5H19" })
  ] });
}
const pp = [
  "Résume les vulnérabilités critiques",
  "Que dois-je corriger en premier ?",
  "Pourquoi ce correctif est-il urgent ?"
];
function mp({ scanId: e }) {
  const [t, n] = D.useState([]), [r, l] = D.useState(""), [i, u] = D.useState(""), [o, s] = D.useState(!1), [f, y] = D.useState(null), h = D.useRef(null);
  D.useEffect(() => {
    const g = h.current;
    g && (g.scrollTop = g.scrollHeight);
  }, [t, r, f]);
  const m = async (g) => {
    const v = g.trim();
    if (!v || o) return;
    u(""), y(null), l(""), s(!0);
    const w = [...t];
    n((d) => [...d, { role: "user", content: v }]);
    let T = "";
    try {
      await op(e, v, w, {
        onToken: (d) => {
          T += d, l(T);
        },
        onDone: () => {
          n((d) => [...d, { role: "assistant", content: T }]), l(""), s(!1);
        },
        onError: (d) => {
          T && n((c) => [...c, { role: "assistant", content: T }]), y(d), l(""), s(!1);
        }
      });
    } catch {
      y("Erreur inattendue"), l(""), s(!1);
    }
  };
  return /* @__PURE__ */ a.jsxs("section", { className: "chat-panel", "aria-label": "Conversation avec l'assistant IA", children: [
    /* @__PURE__ */ a.jsxs("header", { className: "chat-head", children: [
      /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
        /* @__PURE__ */ a.jsx(Cc, { size: 13 }),
        "Conversation IA"
      ] }),
      /* @__PURE__ */ a.jsx("span", { className: "chat-meta", children: "streaming" })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "chat-log", ref: h, children: [
      t.length === 0 && !o && /* @__PURE__ */ a.jsx("div", { className: "chat-empty", children: "Posez une question sur cette analyse. L'assistant répond uniquement à partir du rapport et du corpus CVE." }),
      t.map((g, v) => /* @__PURE__ */ a.jsxs("div", { className: `chat-msg chat-msg--${g.role}`, children: [
        /* @__PURE__ */ a.jsx("span", { className: "chat-role", children: g.role === "user" ? "Vous" : "DevGuard" }),
        /* @__PURE__ */ a.jsx("div", { className: "chat-bubble", children: g.content })
      ] }, v)),
      o && /* @__PURE__ */ a.jsxs("div", { className: "chat-msg chat-msg--assistant chat-msg--streaming", children: [
        /* @__PURE__ */ a.jsx("span", { className: "chat-role", children: "DevGuard" }),
        /* @__PURE__ */ a.jsxs("div", { className: "chat-bubble", children: [
          r || "…",
          /* @__PURE__ */ a.jsx("span", { className: "chat-caret", "aria-hidden": "true" })
        ] })
      ] }),
      f && /* @__PURE__ */ a.jsx("div", { className: "chat-error", role: "alert", children: f })
    ] }),
    t.length === 0 && !o && /* @__PURE__ */ a.jsx("div", { className: "chat-suggestions", children: pp.map((g) => /* @__PURE__ */ a.jsx(
      "button",
      {
        type: "button",
        className: "chip-btn",
        onClick: () => void m(g),
        children: g
      },
      g
    )) }),
    /* @__PURE__ */ a.jsxs(
      "form",
      {
        className: "chat-form",
        onSubmit: (g) => {
          g.preventDefault(), m(i);
        },
        children: [
          /* @__PURE__ */ a.jsx(
            "input",
            {
              className: "chat-input",
              value: i,
              placeholder: "Poser une question sur l'analyse…",
              onChange: (g) => u(g.target.value),
              disabled: o,
              "aria-label": "Votre question"
            }
          ),
          /* @__PURE__ */ a.jsx("button", { type: "submit", className: "btn btn-primary", disabled: o || !i.trim(), children: o ? "…" : "Envoyer" })
        ]
      }
    )
  ] });
}
function hp({
  scanId: e,
  onScanIdChange: t,
  running: n,
  ready: r,
  pdfState: l,
  onAnalyze: i,
  onPdfAction: u
}) {
  const o = !n && e.trim().length > 0, s = l === "generating" ? "Génération du PDF…" : l === "ready" ? "Télécharger le PDF" : "Générer le PDF";
  return /* @__PURE__ */ a.jsx("section", { className: "panel controls", "aria-label": "Commandes d'analyse", children: /* @__PURE__ */ a.jsxs("div", { className: "controls-grid", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "field", children: [
      /* @__PURE__ */ a.jsx("label", { className: "kicker", htmlFor: "scan-id", children: "Scan ID" }),
      /* @__PURE__ */ a.jsxs("div", { className: `input-shell ${n ? "is-locked" : ""}`, children: [
        /* @__PURE__ */ a.jsx("span", { className: "input-prefix", "aria-hidden": "true", children: ">" }),
        /* @__PURE__ */ a.jsx(
          "input",
          {
            id: "scan-id",
            value: e,
            onChange: (f) => t(f.target.value),
            placeholder: "scan-001",
            disabled: n,
            spellCheck: !1,
            autoComplete: "off",
            "aria-describedby": "scan-id-hint",
            onKeyDown: (f) => {
              f.key === "Enter" && o && i();
            }
          }
        ),
        n && /* @__PURE__ */ a.jsx("span", { className: "input-lock", children: "verrouillé" })
      ] }),
      /* @__PURE__ */ a.jsx("p", { className: "hint", id: "scan-id-hint", children: "Entrée pour lancer · identifiant fourni par le module scan" })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "controls-actions", children: [
      /* @__PURE__ */ a.jsxs("button", { className: "btn btn-primary", onClick: i, disabled: !o, children: [
        /* @__PURE__ */ a.jsx(Nc, { size: 15 }),
        n ? "Analyse en cours…" : "Lancer l’analyse"
      ] }),
      r && /* @__PURE__ */ a.jsxs(
        "button",
        {
          className: "btn btn-ghost",
          onClick: u,
          disabled: l === "generating",
          children: [
            /* @__PURE__ */ a.jsx(jc, { size: 15 }),
            s
          ]
        }
      )
    ] })
  ] }) });
}
function vp({ scanId: e, onAnalyze: t }) {
  return /* @__PURE__ */ a.jsxs("section", { className: "panel empty", "aria-label": "Prêt à analyser", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "window-bar", "aria-hidden": "true", children: [
      /* @__PURE__ */ a.jsxs("span", { className: "window-dots", children: [
        /* @__PURE__ */ a.jsx("i", {}),
        /* @__PURE__ */ a.jsx("i", {}),
        /* @__PURE__ */ a.jsx("i", {})
      ] }),
      /* @__PURE__ */ a.jsxs("span", { className: "window-title", children: [
        /* @__PURE__ */ a.jsx(dp, { size: 13 }),
        "devguard — analysis"
      ] })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "terminal-body", children: [
      /* @__PURE__ */ a.jsxs("p", { className: "term-line", children: [
        /* @__PURE__ */ a.jsx("span", { className: "prompt", children: "$" }),
        " devguard analyze ",
        /* @__PURE__ */ a.jsx("span", { className: "flag", children: "--scan" }),
        " ",
        /* @__PURE__ */ a.jsx("span", { className: "value", children: e || "scan-001" })
      ] }),
      /* @__PURE__ */ a.jsxs("p", { className: "term-line term-muted", children: [
        /* @__PURE__ */ a.jsx("span", { className: "comment", children: "#" }),
        " Le scanner détecte, l'IA explique."
      ] }),
      /* @__PURE__ */ a.jsxs("p", { className: "term-line", children: [
        /* @__PURE__ */ a.jsx("span", { className: "prompt", children: "$" }),
        " ",
        /* @__PURE__ */ a.jsx("span", { className: "cursor", "aria-hidden": "true" })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { className: "empty-copy", children: [
        /* @__PURE__ */ a.jsx("h2", { children: "Prêt à analyser" }),
        /* @__PURE__ */ a.jsxs("p", { children: [
          "Entrez un ",
          /* @__PURE__ */ a.jsx("strong", { children: "Scan ID" }),
          " puis lancez l'analyse. Le module scan fournit les findings, l'IA produit ",
          /* @__PURE__ */ a.jsx("em", { children: "explication" }),
          ", ",
          /* @__PURE__ */ a.jsx("em", { children: "impact" }),
          " et",
          " ",
          /* @__PURE__ */ a.jsx("em", { children: "recommandation" }),
          " — le tout réuni dans un rapport consultable et exportable en PDF."
        ] }),
        /* @__PURE__ */ a.jsxs("button", { className: "btn btn-primary", onClick: t, children: [
          /* @__PURE__ */ a.jsx(Nc, { size: 15 }),
          "Lancer l’analyse"
        ] })
      ] })
    ] })
  ] });
}
const ml = {
  PENDING: "En attente",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminé",
  PARTIAL: "Partiel",
  FAILED: "Échec"
}, yp = ["Requête", "Scan & findings", "Analyse IA", "Rapport"];
function gp({ status: e, step: t, elapsed: n }) {
  const r = String(Math.floor(n / 60)).padStart(2, "0"), l = String(n % 60).padStart(2, "0");
  return /* @__PURE__ */ a.jsxs("section", { className: "panel progress-card scanlines", "aria-busy": "true", "aria-label": "Progression de l'analyse", children: [
    /* @__PURE__ */ a.jsx("div", { className: "scan-beam", "aria-hidden": "true" }),
    /* @__PURE__ */ a.jsx("ol", { className: "steps", children: yp.map((i, u) => {
      const o = u < t ? "done" : u === t ? "active" : "todo";
      return /* @__PURE__ */ a.jsxs("li", { className: `step step--${o}`, "aria-current": o === "active" ? "step" : void 0, children: [
        /* @__PURE__ */ a.jsx("span", { className: "step-dot", children: o === "done" ? /* @__PURE__ */ a.jsx(_c, { size: 13 }) : u + 1 }),
        /* @__PURE__ */ a.jsx("span", { className: "step-label", children: i })
      ] }, i);
    }) }),
    /* @__PURE__ */ a.jsxs("div", { className: "progress-foot", children: [
      /* @__PURE__ */ a.jsxs("p", { className: "progress-status", role: "status", children: [
        /* @__PURE__ */ a.jsx("span", { className: "led led--live", "aria-hidden": "true" }),
        ml[e ?? ""] ?? e ?? "Démarrage…"
      ] }),
      /* @__PURE__ */ a.jsxs("p", { className: "progress-timer", children: [
        /* @__PURE__ */ a.jsx("span", { className: "kicker", children: "Temps" }),
        /* @__PURE__ */ a.jsxs("span", { className: "timer-value", children: [
          r,
          ":",
          l
        ] })
      ] })
    ] })
  ] });
}
function kp() {
  return /* @__PURE__ */ a.jsxs("section", { className: "panel report", "aria-busy": "true", "aria-label": "Chargement du rapport", children: [
    /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-title" }),
    /* @__PURE__ */ a.jsxs("div", { className: "skeleton-row", children: [
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-chip" }),
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-chip" }),
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-chip" })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "skeleton-row", children: [
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-stat" })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-block" }),
    /* @__PURE__ */ a.jsx("div", { className: "skeleton skeleton-block" }),
    /* @__PURE__ */ a.jsx("p", { className: "skeleton-caption", children: "Récupération du rapport…" })
  ] });
}
const xp = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low"
};
function wp(e) {
  return /^https?:\/\//i.test(e);
}
function Sp({ vuln: e, index: t }) {
  const n = xp[e.severity] ?? "low", r = Math.min(t, 11);
  return /* @__PURE__ */ a.jsxs(
    "article",
    {
      className: `vuln sev-${n}`,
      style: { "--i": r },
      "aria-label": `${e.severity} ${e.cveId}`,
      children: [
        /* @__PURE__ */ a.jsxs("header", { className: "vuln-head", children: [
          /* @__PURE__ */ a.jsxs("span", { className: "vuln-index", "aria-hidden": "true", children: [
            "#",
            String(t + 1).padStart(2, "0")
          ] }),
          /* @__PURE__ */ a.jsx("span", { className: "sev-chip", children: e.severity }),
          /* @__PURE__ */ a.jsx("h3", { className: "vuln-cve", children: e.cveId }),
          e.packageName && /* @__PURE__ */ a.jsxs("p", { className: "vuln-pkg", children: [
            /* @__PURE__ */ a.jsx("code", { children: e.packageName }),
            e.installedVersion && /* @__PURE__ */ a.jsx("span", { className: "ver", children: e.installedVersion }),
            e.fixedVersion && /* @__PURE__ */ a.jsxs("span", { className: "fix", children: [
              /* @__PURE__ */ a.jsx("span", { "aria-hidden": "true", children: "→" }),
              " correctif ",
              e.fixedVersion
            ] })
          ] })
        ] }),
        e.scannerDescription && /* @__PURE__ */ a.jsxs("div", { className: "scanner-block", children: [
          /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
            /* @__PURE__ */ a.jsx(qi, { size: 12 }),
            "Scanner"
          ] }),
          /* @__PURE__ */ a.jsx("p", { children: e.scannerDescription })
        ] }),
        e.aiGenerated ? /* @__PURE__ */ a.jsxs("div", { className: "ai-block", children: [
          /* @__PURE__ */ a.jsxs("div", { className: "ai-head", children: [
            /* @__PURE__ */ a.jsx("span", { className: "ai-badge", children: "[IA]" }),
            /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
              /* @__PURE__ */ a.jsx(Cc, { size: 12 }),
              "Interprétation générée"
            ] })
          ] }),
          /* @__PURE__ */ a.jsxs("div", { className: "ai-body", children: [
            /* @__PURE__ */ a.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ a.jsx("span", { className: "ai-label", children: "Explication" }),
              /* @__PURE__ */ a.jsx("span", { className: "ai-text", children: e.explanation ?? "—" })
            ] }),
            e.impact && /* @__PURE__ */ a.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ a.jsx("span", { className: "ai-label", children: "Impact" }),
              /* @__PURE__ */ a.jsx("span", { className: "ai-text", children: e.impact })
            ] }),
            e.recommendation && /* @__PURE__ */ a.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ a.jsx("span", { className: "ai-label", children: "Recommandation" }),
              /* @__PURE__ */ a.jsx("span", { className: "ai-text", children: e.recommendation })
            ] })
          ] }),
          !e.contextSufficient && /* @__PURE__ */ a.jsxs("p", { className: "warn-line", role: "note", children: [
            /* @__PURE__ */ a.jsx(Yu, { size: 14 }),
            "Contexte insuffisant pour une analyse complète."
          ] }),
          e.sources.length > 0 && /* @__PURE__ */ a.jsxs("div", { className: "sources", children: [
            /* @__PURE__ */ a.jsx("span", { className: "kicker", children: "Sources" }),
            /* @__PURE__ */ a.jsx("ul", { children: e.sources.map((l) => /* @__PURE__ */ a.jsx("li", { children: wp(l) ? /* @__PURE__ */ a.jsx("a", { href: l, target: "_blank", rel: "noreferrer noopener", children: l }) : /* @__PURE__ */ a.jsx("span", { children: l }) }, l)) })
          ] })
        ] }) : /* @__PURE__ */ a.jsxs("div", { className: "ai-block ai-missing", children: [
          /* @__PURE__ */ a.jsx("span", { className: "ai-badge ai-badge--off", children: "[IA]" }),
          /* @__PURE__ */ a.jsx("p", { children: "Analyse IA indisponible pour cette vulnérabilité." })
        ] })
      ]
    }
  );
}
const Ep = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"], zr = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
function Np({ report: e, pdfState: t, onPdfAction: n, onOpenScan: r }) {
  const [l, i] = D.useState("ALL"), u = e.vulnerabilities.reduce(
    (v, w) => (v[w.severity] = (v[w.severity] ?? 0) + 1, v),
    {}
  ), o = e.vulnerabilities.length, s = e.vulnerabilities.filter((v) => v.aiGenerated).length, f = e.vulnerabilities.filter((v) => v.fixedVersion).length, y = o > 0 ? Math.round(s / o * 100) : 0, h = l === "ALL" ? e.vulnerabilities : e.vulnerabilities.filter((v) => v.severity === l), m = ml[e.status] ?? e.status, g = t === "generating" ? "Génération…" : t === "ready" ? "Télécharger le PDF" : "Générer le PDF";
  return /* @__PURE__ */ a.jsxs("section", { className: "panel report", "aria-label": `Rapport ${e.scanId}`, children: [
    /* @__PURE__ */ a.jsxs("header", { className: "report-head", children: [
      /* @__PURE__ */ a.jsxs("div", { className: "report-title", children: [
        /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ a.jsx(_c, { size: 12 }),
          " Rapport d'analyse"
        ] }),
        /* @__PURE__ */ a.jsxs("div", { className: "report-title-row", children: [
          /* @__PURE__ */ a.jsx("h2", { children: e.scanId }),
          /* @__PURE__ */ a.jsx("span", { className: `badge badge--${e.status.toLowerCase()}`, children: m })
        ] })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { className: "report-actions", children: [
        r && /* @__PURE__ */ a.jsxs("button", { className: "btn btn-ghost btn-sm", onClick: r, children: [
          /* @__PURE__ */ a.jsx(qi, { size: 14 }),
          "Voir le résultat brut"
        ] }),
        /* @__PURE__ */ a.jsxs(
          "button",
          {
            className: "btn btn-ghost btn-sm",
            onClick: n,
            disabled: t === "generating",
            children: [
              /* @__PURE__ */ a.jsx(jc, { size: 14 }),
              g
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ a.jsxs("ul", { className: "meta", children: [
      /* @__PURE__ */ a.jsxs("li", { children: [
        /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ a.jsx(fp, { size: 12 }),
          " Image"
        ] }),
        /* @__PURE__ */ a.jsx("span", { className: "meta-value", children: e.image ?? "N/A" })
      ] }),
      /* @__PURE__ */ a.jsxs("li", { children: [
        /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ a.jsx(qi, { size: 12 }),
          " Scanner"
        ] }),
        /* @__PURE__ */ a.jsx("span", { className: "meta-value", children: e.scannerVersion ?? "N/A" })
      ] }),
      /* @__PURE__ */ a.jsxs("li", { children: [
        /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ a.jsx(cp, { size: 12 }),
          " Date du scan"
        ] }),
        /* @__PURE__ */ a.jsx("span", { className: "meta-value", children: e.scanDate ?? "N/A" })
      ] })
    ] }),
    e.errorMessage && /* @__PURE__ */ a.jsxs("p", { className: "alert-line", role: "status", children: [
      /* @__PURE__ */ a.jsx(Yu, { size: 14 }),
      e.errorMessage
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "stats", children: [
      /* @__PURE__ */ a.jsxs("div", { className: "stat", children: [
        /* @__PURE__ */ a.jsx("strong", { className: "stat-num", children: o }),
        /* @__PURE__ */ a.jsx("span", { className: "stat-label", children: "Vulnérabilités" })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { className: "stat stat--ai", children: [
        /* @__PURE__ */ a.jsxs("strong", { className: "stat-num", children: [
          s,
          /* @__PURE__ */ a.jsxs("span", { className: "stat-den", children: [
            "/",
            o
          ] })
        ] }),
        /* @__PURE__ */ a.jsxs("span", { className: "stat-label", children: [
          "Analyse IA · ",
          y,
          "%"
        ] })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { className: "stat stat--fix", children: [
        /* @__PURE__ */ a.jsx("strong", { className: "stat-num", children: f }),
        /* @__PURE__ */ a.jsx("span", { className: "stat-label", children: "Correctifs dispo." })
      ] }),
      zr.map(
        (v) => u[v] ? /* @__PURE__ */ a.jsxs("div", { className: `stat stat-sev sev-${v.toLowerCase()}`, children: [
          /* @__PURE__ */ a.jsx("strong", { className: "stat-num", children: u[v] }),
          /* @__PURE__ */ a.jsx("span", { className: "stat-label", children: v })
        ] }, v) : null
      )
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "sev-bar-block", children: [
      /* @__PURE__ */ a.jsx(
        "div",
        {
          className: "sev-bar",
          role: "img",
          "aria-label": `Répartition : ${zr.map(
            (v) => `${v} ${u[v] ?? 0}`
          ).join(", ")}`,
          children: zr.map(
            (v) => u[v] ? /* @__PURE__ */ a.jsx(
              "span",
              {
                className: `sev-seg sev-${v.toLowerCase()}`,
                style: { flexBasis: `${(u[v] / o * 100).toFixed(1)}%` },
                children: u[v]
              },
              v
            ) : null
          )
        }
      ),
      /* @__PURE__ */ a.jsx("ul", { className: "sev-legend", children: zr.map(
        (v) => u[v] ? /* @__PURE__ */ a.jsxs("li", { className: `sev-${v.toLowerCase()}`, children: [
          /* @__PURE__ */ a.jsx("i", { "aria-hidden": "true" }),
          v,
          /* @__PURE__ */ a.jsxs("span", { className: "legend-count", children: [
            u[v],
            " · ",
            Math.round(u[v] / o * 100),
            "%"
          ] })
        ] }, v) : null
      ) })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "legend-line", children: [
      /* @__PURE__ */ a.jsxs("span", { className: "legend-scanner", children: [
        /* @__PURE__ */ a.jsx("i", { "aria-hidden": "true" }),
        " Données du scanner"
      ] }),
      /* @__PURE__ */ a.jsxs("span", { className: "legend-ai", children: [
        /* @__PURE__ */ a.jsx("i", { "aria-hidden": "true" }),
        " Interprétation IA (générée)"
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "filters", role: "group", "aria-label": "Filtrer par sévérité", children: Ep.map((v) => {
      const w = l === v, T = v === "ALL" ? o : u[v] ?? 0;
      return /* @__PURE__ */ a.jsxs(
        "button",
        {
          className: `chip ${v !== "ALL" ? `sev-${v.toLowerCase()}` : ""} ${w ? "chip-on" : ""}`,
          onClick: () => i(v),
          disabled: v !== "ALL" && T === 0,
          "aria-pressed": w,
          children: [
            v === "ALL" ? "Toutes" : v,
            /* @__PURE__ */ a.jsx("span", { className: "chip-count", children: T })
          ]
        },
        v
      );
    }) }),
    /* @__PURE__ */ a.jsx("p", { className: "result-count", role: "status", children: h.length === 0 ? "Aucune vulnérabilité pour ce filtre." : `${h.length} vulnérabilité${h.length > 1 ? "s" : ""} affichée${h.length > 1 ? "s" : ""}${l !== "ALL" ? ` sur ${o}` : ""}` }),
    /* @__PURE__ */ a.jsx("div", { className: "vuln-list", children: h.map((v, w) => /* @__PURE__ */ a.jsx(Sp, { vuln: v, index: w }, `${v.cveId}-${v.packageName ?? ""}`)) })
  ] });
}
const os = /* @__PURE__ */ new Set(["COMPLETED", "PARTIAL", "FAILED"]), ss = {
  idle: "En veille",
  starting: "Requête…",
  analyzing: "Analyse en cours",
  ready: "Rapport prêt",
  error: "Erreur"
};
function jp(e) {
  const { runId: t, apiBase: n, authToken: r, embedded: l, autoLoad: i, onOpenScan: u, onReportReady: o, onBackToProjects: s } = e, [f, y] = D.useState(t ?? ""), [h, m] = D.useState("idle"), [g, v] = D.useState(null), [w, T] = D.useState(null), [d, c] = D.useState(null), [p, k] = D.useState("idle"), [E, j] = D.useState(0), [C, _] = D.useState(0), $ = D.useRef(null), z = D.useRef(null), re = D.useRef(void 0), Oe = D.useRef(!1), Fe = D.useRef(null);
  D.useEffect(() => {
    re.current = e.onUnauthorized;
  }), D.useEffect(() => {
    tp({
      base: n ?? "",
      token: r ?? "",
      onUnauthorized: () => {
        var I;
        return (I = re.current) == null ? void 0 : I.call(re);
      }
    });
  }, [n, r]);
  const lt = () => {
    $.current && (clearInterval($.current), $.current = null);
  }, Ct = () => {
    z.current && (clearInterval(z.current), z.current = null);
  }, _t = (I) => I instanceof Gu ? (Oe.current = !0, !0) : !1, Pt = (I) => {
    _t(I), c(I instanceof Error ? I.message : String(I)), m("error");
  }, S = D.useRef(t);
  D.useEffect(() => {
    S.current !== t && (S.current = t, lt(), Ct(), y(t ?? ""), m("idle"), v(null), T(null), c(null), k("idle"), j(0), _(0), Fe.current = null, Oe.current = !1);
  }, [t]), D.useEffect(
    () => () => {
      lt(), Ct();
    },
    []
  );
  const P = (I) => {
    let Ge = 0;
    k("generating");
    const $e = setInterval(async () => {
      Ge += 1;
      try {
        await ip(I) && (clearInterval($e), k("ready"));
      } catch {
      }
      Ge > 30 && (clearInterval($e), k((Xu) => Xu === "ready" ? Xu : "idle"));
    }, 1e3);
  }, L = D.useCallback(
    async (I) => {
      lt(), Ct(), _(3);
      try {
        const Ge = await lp(I);
        T(Ge), m("ready"), Ge && (o == null || o(I)), await us(I), P(I);
      } catch (Ge) {
        Pt(Ge);
      }
    },
    [o]
  ), F = async () => {
    if (f) {
      lt(), Ct(), T(null), c(null), v(null), k("idle"), j(0), _(1), m("starting");
      try {
        const I = await np(f);
        v(I.status), m("analyzing");
        const Ge = Date.now();
        z.current = setInterval(() => {
          j(Math.floor((Date.now() - Ge) / 1e3));
        }, 1e3), $.current = setInterval(async () => {
          try {
            const $e = await rp(f);
            if (!$e) return;
            v($e.status), ($e.status === "IN_PROGRESS" || $e.status === "PENDING") && _(2), os.has($e.status) && await L(f);
          } catch ($e) {
            lt(), Ct(), Pt($e);
          }
        }, 1e3);
      } catch (I) {
        Pt(I);
      }
    }
  };
  D.useEffect(() => {
    if (!i) return;
    const I = (t ?? "").trim();
    !I || Fe.current === I || h !== "idle" || g !== null || (Fe.current = I, F());
  }, [i, t, h, g]), D.useEffect(() => {
    !Oe.current || !r || (Oe.current = !1, c(null), _(0), m("idle"), f && (Fe.current = f, F()));
  }, [r]);
  const G = async () => {
    if (p === "ready") {
      try {
        await up(f);
      } catch (I) {
        _t(I), c(I instanceof Error ? I.message : String(I));
      }
      return;
    }
    k("generating");
    try {
      await us(f), P(f);
    } catch (I) {
      k("idle"), _t(I), c(I instanceof Error ? I.message : String(I));
    }
  }, zt = l ? "dg-ai-page dg-ai-page--embed" : "dg-ai-page";
  if (!!!(t && t.trim()))
    return /* @__PURE__ */ a.jsx("div", { className: zt, children: /* @__PURE__ */ a.jsx("div", { className: "app", children: /* @__PURE__ */ a.jsx("main", { className: "container", children: /* @__PURE__ */ a.jsxs("div", { className: "no-scan", children: [
      /* @__PURE__ */ a.jsxs("span", { className: "kicker", children: [
        /* @__PURE__ */ a.jsx(ap, { size: 14 }),
        "Module IA"
      ] }),
      /* @__PURE__ */ a.jsx("div", { className: "no-scan-title", children: "Sélectionnez une analyse à expliquer" }),
      /* @__PURE__ */ a.jsxs("p", { className: "no-scan-text", children: [
        "Choisissez une analyse dans la barre latérale, ou ouvrez un lien du type",
        " ",
        /* @__PURE__ */ a.jsx("code", { children: "/ai/12" }),
        ". L'assistant vous expliquera les vulnérabilités détectées et les correctifs à appliquer."
      ] }),
      /* @__PURE__ */ a.jsx("div", { className: "no-scan-path", children: "/ai" }),
      s && /* @__PURE__ */ a.jsx("button", { className: "btn btn-ghost btn-sm", onClick: () => s(), children: "Retour aux projets" })
    ] }) }) }) });
  const Qe = h === "starting" || h === "analyzing", Ke = Qe && g !== null && os.has(g) && w === null && C >= 3, Lt = h === "analyzing" ? ml[g ?? ""] ?? ss[h] : ss[h];
  return /* @__PURE__ */ a.jsx("div", { className: zt, children: /* @__PURE__ */ a.jsx("div", { className: "app", children: /* @__PURE__ */ a.jsxs("main", { className: "container", children: [
    /* @__PURE__ */ a.jsx("div", { className: "page-status", children: /* @__PURE__ */ a.jsxs(
      "span",
      {
        className: `phase-pill phase--${h}`,
        role: "status",
        "aria-live": "polite",
        "aria-label": `État : ${Lt}`,
        children: [
          /* @__PURE__ */ a.jsx("span", { className: `led ${Qe ? "led--live" : ""}`, "aria-hidden": "true" }),
          /* @__PURE__ */ a.jsx("span", { "aria-hidden": "true", children: Lt })
        ]
      }
    ) }),
    /* @__PURE__ */ a.jsx(
      hp,
      {
        scanId: f,
        onScanIdChange: y,
        running: Qe,
        ready: h === "ready",
        pdfState: p,
        onAnalyze: () => void F(),
        onPdfAction: () => void G()
      }
    ),
    Qe && /* @__PURE__ */ a.jsx(gp, { status: g, step: C, elapsed: E }),
    g && !Qe && !w && !d && /* @__PURE__ */ a.jsxs("div", { className: `status-line status--${g.toLowerCase()}`, role: "status", children: [
      /* @__PURE__ */ a.jsx("span", { className: "led", "aria-hidden": "true" }),
      "Statut : ",
      /* @__PURE__ */ a.jsx("strong", { children: ml[g] ?? g })
    ] }),
    d && /* @__PURE__ */ a.jsxs("div", { className: "alert-panel", role: "alert", children: [
      /* @__PURE__ */ a.jsx(Yu, { size: 16 }),
      /* @__PURE__ */ a.jsxs("div", { className: "alert-body", children: [
        /* @__PURE__ */ a.jsx("strong", { children: "Erreur" }),
        /* @__PURE__ */ a.jsx("p", { children: d })
      ] }),
      /* @__PURE__ */ a.jsx("button", { className: "btn btn-danger btn-sm", onClick: () => void F(), children: "Réessayer" })
    ] }),
    h === "idle" && /* @__PURE__ */ a.jsx(vp, { scanId: f, onAnalyze: () => void F() }),
    Ke && /* @__PURE__ */ a.jsx(kp, {}),
    w && /* @__PURE__ */ a.jsx(
      Np,
      {
        report: w,
        pdfState: p,
        onPdfAction: () => void G(),
        onOpenScan: u ? () => u(f) : void 0
      }
    ),
    w && /* @__PURE__ */ a.jsx(mp, { scanId: f })
  ] }) }) });
}
const _p = [
  "openScan",
  "reportReady",
  "backToProjects",
  "authRequired"
];
function Lr(e, t, n) {
  e.dispatchEvent(
    new CustomEvent(t, { detail: n, bubbles: !0, composed: !0 })
  );
}
function Cp(e, t) {
  const n = t.onOpenScan, r = t.onReportReady, l = t.onBackToProjects, i = t.onUnauthorized;
  return {
    ...t,
    onOpenScan: (u) => {
      Lr(e, "openScan", { runId: u }), n == null || n(u);
    },
    onReportReady: (u) => {
      Lr(e, "reportReady", { runId: u }), r == null || r(u);
    },
    onBackToProjects: () => {
      Lr(e, "backToProjects", {}), l == null || l();
    },
    onUnauthorized: () => {
      Lr(e, "authRequired", {}), i == null || i();
    }
  };
}
function Pp(e, t = {}) {
  const n = wc(e);
  let r = { ...t };
  const l = () => {
    n.render(/* @__PURE__ */ a.jsx(jp, { ...Cp(e, r) }));
  };
  return l(), {
    update(i) {
      r = { ...r, ...i }, l();
    },
    unmount() {
      n.unmount();
    }
  };
}
export {
  _p as AI_PAGE_EVENTS,
  Pp as mountAiPage
};
