var ku = { exports: {} }, Cl = {}, wu = { exports: {} }, D = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var vr = Symbol.for("react.element"), Vc = Symbol.for("react.portal"), Bc = Symbol.for("react.fragment"), Hc = Symbol.for("react.strict_mode"), Wc = Symbol.for("react.profiler"), Qc = Symbol.for("react.provider"), Gc = Symbol.for("react.context"), Kc = Symbol.for("react.forward_ref"), Yc = Symbol.for("react.suspense"), Xc = Symbol.for("react.memo"), Zc = Symbol.for("react.lazy"), oo = Symbol.iterator;
function Jc(e) {
  return e === null || typeof e != "object" ? null : (e = oo && e[oo] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Su = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, Nu = Object.assign, Eu = {};
function _n(e, t, n) {
  this.props = e, this.context = t, this.refs = Eu, this.updater = n || Su;
}
_n.prototype.isReactComponent = {};
_n.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
_n.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function ju() {
}
ju.prototype = _n.prototype;
function us(e, t, n) {
  this.props = e, this.context = t, this.refs = Eu, this.updater = n || Su;
}
var as = us.prototype = new ju();
as.constructor = us;
Nu(as, _n.prototype);
as.isPureReactComponent = !0;
var uo = Array.isArray, Cu = Object.prototype.hasOwnProperty, cs = { current: null }, _u = { key: !0, ref: !0, __self: !0, __source: !0 };
function Pu(e, t, n) {
  var r, l = {}, i = null, s = null;
  if (t != null) for (r in t.ref !== void 0 && (s = t.ref), t.key !== void 0 && (i = "" + t.key), t) Cu.call(t, r) && !_u.hasOwnProperty(r) && (l[r] = t[r]);
  var o = arguments.length - 2;
  if (o === 1) l.children = n;
  else if (1 < o) {
    for (var a = Array(o), f = 0; f < o; f++) a[f] = arguments[f + 2];
    l.children = a;
  }
  if (e && e.defaultProps) for (r in o = e.defaultProps, o) l[r] === void 0 && (l[r] = o[r]);
  return { $$typeof: vr, type: e, key: i, ref: s, props: l, _owner: cs.current };
}
function qc(e, t) {
  return { $$typeof: vr, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function fs(e) {
  return typeof e == "object" && e !== null && e.$$typeof === vr;
}
function bc(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var ao = /\/+/g;
function Bl(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? bc("" + e.key) : t.toString(36);
}
function Vr(e, t, n, r, l) {
  var i = typeof e;
  (i === "undefined" || i === "boolean") && (e = null);
  var s = !1;
  if (e === null) s = !0;
  else switch (i) {
    case "string":
    case "number":
      s = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case vr:
        case Vc:
          s = !0;
      }
  }
  if (s) return s = e, l = l(s), e = r === "" ? "." + Bl(s, 0) : r, uo(l) ? (n = "", e != null && (n = e.replace(ao, "$&/") + "/"), Vr(l, t, n, "", function(f) {
    return f;
  })) : l != null && (fs(l) && (l = qc(l, n + (!l.key || s && s.key === l.key ? "" : ("" + l.key).replace(ao, "$&/") + "/") + e)), t.push(l)), 1;
  if (s = 0, r = r === "" ? "." : r + ":", uo(e)) for (var o = 0; o < e.length; o++) {
    i = e[o];
    var a = r + Bl(i, o);
    s += Vr(i, t, n, a, l);
  }
  else if (a = Jc(e), typeof a == "function") for (e = a.call(e), o = 0; !(i = e.next()).done; ) i = i.value, a = r + Bl(i, o++), s += Vr(i, t, n, a, l);
  else if (i === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return s;
}
function Sr(e, t, n) {
  if (e == null) return e;
  var r = [], l = 0;
  return Vr(e, r, "", "", function(i) {
    return t.call(n, i, l++);
  }), r;
}
function ef(e) {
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
var ce = { current: null }, Br = { transition: null }, tf = { ReactCurrentDispatcher: ce, ReactCurrentBatchConfig: Br, ReactCurrentOwner: cs };
function zu() {
  throw Error("act(...) is not supported in production builds of React.");
}
D.Children = { map: Sr, forEach: function(e, t, n) {
  Sr(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return Sr(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return Sr(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!fs(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
D.Component = _n;
D.Fragment = Bc;
D.Profiler = Wc;
D.PureComponent = us;
D.StrictMode = Hc;
D.Suspense = Yc;
D.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = tf;
D.act = zu;
D.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = Nu({}, e.props), l = e.key, i = e.ref, s = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (i = t.ref, s = cs.current), t.key !== void 0 && (l = "" + t.key), e.type && e.type.defaultProps) var o = e.type.defaultProps;
    for (a in t) Cu.call(t, a) && !_u.hasOwnProperty(a) && (r[a] = t[a] === void 0 && o !== void 0 ? o[a] : t[a]);
  }
  var a = arguments.length - 2;
  if (a === 1) r.children = n;
  else if (1 < a) {
    o = Array(a);
    for (var f = 0; f < a; f++) o[f] = arguments[f + 2];
    r.children = o;
  }
  return { $$typeof: vr, type: e.type, key: l, ref: i, props: r, _owner: s };
};
D.createContext = function(e) {
  return e = { $$typeof: Gc, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: Qc, _context: e }, e.Consumer = e;
};
D.createElement = Pu;
D.createFactory = function(e) {
  var t = Pu.bind(null, e);
  return t.type = e, t;
};
D.createRef = function() {
  return { current: null };
};
D.forwardRef = function(e) {
  return { $$typeof: Kc, render: e };
};
D.isValidElement = fs;
D.lazy = function(e) {
  return { $$typeof: Zc, _payload: { _status: -1, _result: e }, _init: ef };
};
D.memo = function(e, t) {
  return { $$typeof: Xc, type: e, compare: t === void 0 ? null : t };
};
D.startTransition = function(e) {
  var t = Br.transition;
  Br.transition = {};
  try {
    e();
  } finally {
    Br.transition = t;
  }
};
D.unstable_act = zu;
D.useCallback = function(e, t) {
  return ce.current.useCallback(e, t);
};
D.useContext = function(e) {
  return ce.current.useContext(e);
};
D.useDebugValue = function() {
};
D.useDeferredValue = function(e) {
  return ce.current.useDeferredValue(e);
};
D.useEffect = function(e, t) {
  return ce.current.useEffect(e, t);
};
D.useId = function() {
  return ce.current.useId();
};
D.useImperativeHandle = function(e, t, n) {
  return ce.current.useImperativeHandle(e, t, n);
};
D.useInsertionEffect = function(e, t) {
  return ce.current.useInsertionEffect(e, t);
};
D.useLayoutEffect = function(e, t) {
  return ce.current.useLayoutEffect(e, t);
};
D.useMemo = function(e, t) {
  return ce.current.useMemo(e, t);
};
D.useReducer = function(e, t, n) {
  return ce.current.useReducer(e, t, n);
};
D.useRef = function(e) {
  return ce.current.useRef(e);
};
D.useState = function(e) {
  return ce.current.useState(e);
};
D.useSyncExternalStore = function(e, t, n) {
  return ce.current.useSyncExternalStore(e, t, n);
};
D.useTransition = function() {
  return ce.current.useTransition();
};
D.version = "18.3.1";
wu.exports = D;
var T = wu.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var nf = T, rf = Symbol.for("react.element"), lf = Symbol.for("react.fragment"), sf = Object.prototype.hasOwnProperty, of = nf.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, uf = { key: !0, ref: !0, __self: !0, __source: !0 };
function Lu(e, t, n) {
  var r, l = {}, i = null, s = null;
  n !== void 0 && (i = "" + n), t.key !== void 0 && (i = "" + t.key), t.ref !== void 0 && (s = t.ref);
  for (r in t) sf.call(t, r) && !uf.hasOwnProperty(r) && (l[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) l[r] === void 0 && (l[r] = t[r]);
  return { $$typeof: rf, type: e, key: i, ref: s, props: l, _owner: of.current };
}
Cl.Fragment = lf;
Cl.jsx = Lu;
Cl.jsxs = Lu;
ku.exports = Cl;
var u = ku.exports, Tu = { exports: {} }, Se = {}, Ru = { exports: {} }, Iu = {};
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
  function t(N, P) {
    var I = N.length;
    N.push(P);
    e: for (; 0 < I; ) {
      var A = I - 1 >>> 1, B = N[A];
      if (0 < l(B, P)) N[A] = P, N[I] = B, I = A;
      else break e;
    }
  }
  function n(N) {
    return N.length === 0 ? null : N[0];
  }
  function r(N) {
    if (N.length === 0) return null;
    var P = N[0], I = N.pop();
    if (I !== P) {
      N[0] = I;
      e: for (var A = 0, B = N.length, Ve = B >>> 1; A < Ve; ) {
        var Te = 2 * (A + 1) - 1, Rt = N[Te], Re = Te + 1, It = N[Re];
        if (0 > l(Rt, I)) Re < B && 0 > l(It, Rt) ? (N[A] = It, N[Re] = I, A = Re) : (N[A] = Rt, N[Te] = I, A = Te);
        else if (Re < B && 0 > l(It, I)) N[A] = It, N[Re] = I, A = Re;
        else break e;
      }
    }
    return P;
  }
  function l(N, P) {
    var I = N.sortIndex - P.sortIndex;
    return I !== 0 ? I : N.id - P.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var i = performance;
    e.unstable_now = function() {
      return i.now();
    };
  } else {
    var s = Date, o = s.now();
    e.unstable_now = function() {
      return s.now() - o;
    };
  }
  var a = [], f = [], y = 1, h = null, m = 3, k = !1, v = !1, g = !1, z = typeof setTimeout == "function" ? setTimeout : null, d = typeof clearTimeout == "function" ? clearTimeout : null, c = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function p(N) {
    for (var P = n(f); P !== null; ) {
      if (P.callback === null) r(f);
      else if (P.startTime <= N) r(f), P.sortIndex = P.expirationTime, t(a, P);
      else break;
      P = n(f);
    }
  }
  function x(N) {
    if (g = !1, p(N), !v) if (n(a) !== null) v = !0, ut(S);
    else {
      var P = n(f);
      P !== null && at(x, P.startTime - N);
    }
  }
  function S(N, P) {
    v = !1, g && (g = !1, d(_), _ = -1), k = !0;
    var I = m;
    try {
      for (p(P), h = n(a); h !== null && (!(h.expirationTime > P) || N && !ye()); ) {
        var A = h.callback;
        if (typeof A == "function") {
          h.callback = null, m = h.priorityLevel;
          var B = A(h.expirationTime <= P);
          P = e.unstable_now(), typeof B == "function" ? h.callback = B : h === n(a) && r(a), p(P);
        } else r(a);
        h = n(a);
      }
      if (h !== null) var Ve = !0;
      else {
        var Te = n(f);
        Te !== null && at(x, Te.startTime - P), Ve = !1;
      }
      return Ve;
    } finally {
      h = null, m = I, k = !1;
    }
  }
  var j = !1, C = null, _ = -1, $ = 5, R = -1;
  function ye() {
    return !(e.unstable_now() - R < $);
  }
  function Xe() {
    if (C !== null) {
      var N = e.unstable_now();
      R = N;
      var P = !0;
      try {
        P = C(!0, N);
      } finally {
        P ? st() : (j = !1, C = null);
      }
    } else j = !1;
  }
  var st;
  if (typeof c == "function") st = function() {
    c(Xe);
  };
  else if (typeof MessageChannel < "u") {
    var ot = new MessageChannel(), Zt = ot.port2;
    ot.port1.onmessage = Xe, st = function() {
      Zt.postMessage(null);
    };
  } else st = function() {
    z(Xe, 0);
  };
  function ut(N) {
    C = N, j || (j = !0, st());
  }
  function at(N, P) {
    _ = z(function() {
      N(e.unstable_now());
    }, P);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(N) {
    N.callback = null;
  }, e.unstable_continueExecution = function() {
    v || k || (v = !0, ut(S));
  }, e.unstable_forceFrameRate = function(N) {
    0 > N || 125 < N ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : $ = 0 < N ? Math.floor(1e3 / N) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return m;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(a);
  }, e.unstable_next = function(N) {
    switch (m) {
      case 1:
      case 2:
      case 3:
        var P = 3;
        break;
      default:
        P = m;
    }
    var I = m;
    m = P;
    try {
      return N();
    } finally {
      m = I;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function(N, P) {
    switch (N) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        N = 3;
    }
    var I = m;
    m = N;
    try {
      return P();
    } finally {
      m = I;
    }
  }, e.unstable_scheduleCallback = function(N, P, I) {
    var A = e.unstable_now();
    switch (typeof I == "object" && I !== null ? (I = I.delay, I = typeof I == "number" && 0 < I ? A + I : A) : I = A, N) {
      case 1:
        var B = -1;
        break;
      case 2:
        B = 250;
        break;
      case 5:
        B = 1073741823;
        break;
      case 4:
        B = 1e4;
        break;
      default:
        B = 5e3;
    }
    return B = I + B, N = { id: y++, callback: P, priorityLevel: N, startTime: I, expirationTime: B, sortIndex: -1 }, I > A ? (N.sortIndex = I, t(f, N), n(a) === null && N === n(f) && (g ? (d(_), _ = -1) : g = !0, at(x, I - A))) : (N.sortIndex = B, t(a, N), v || k || (v = !0, ut(S))), N;
  }, e.unstable_shouldYield = ye, e.unstable_wrapCallback = function(N) {
    var P = m;
    return function() {
      var I = m;
      m = P;
      try {
        return N.apply(this, arguments);
      } finally {
        m = I;
      }
    };
  };
})(Iu);
Ru.exports = Iu;
var af = Ru.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var cf = T, we = af;
function w(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Du = /* @__PURE__ */ new Set(), bn = {};
function Kt(e, t) {
  kn(e, t), kn(e + "Capture", t);
}
function kn(e, t) {
  for (bn[e] = t, e = 0; e < t.length; e++) Du.add(t[e]);
}
var tt = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), hi = Object.prototype.hasOwnProperty, ff = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, co = {}, fo = {};
function df(e) {
  return hi.call(fo, e) ? !0 : hi.call(co, e) ? !1 : ff.test(e) ? fo[e] = !0 : (co[e] = !0, !1);
}
function pf(e, t, n, r) {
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
function hf(e, t, n, r) {
  if (t === null || typeof t > "u" || pf(e, t, n, r)) return !0;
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
function fe(e, t, n, r, l, i, s) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = s;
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
var ds = /[\-:]([a-z])/g;
function ps(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    ds,
    ps
  );
  ne[t] = new fe(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(ds, ps);
  ne[t] = new fe(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(ds, ps);
  ne[t] = new fe(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  ne[e] = new fe(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
ne.xlinkHref = new fe("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  ne[e] = new fe(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function hs(e, t, n, r) {
  var l = ne.hasOwnProperty(t) ? ne[t] : null;
  (l !== null ? l.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (hf(t, n, l, r) && (n = null), r || l === null ? df(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : l.mustUseProperty ? e[l.propertyName] = n === null ? l.type === 3 ? !1 : "" : n : (t = l.attributeName, r = l.attributeNamespace, n === null ? e.removeAttribute(t) : (l = l.type, n = l === 3 || l === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var it = cf.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, Nr = Symbol.for("react.element"), en = Symbol.for("react.portal"), tn = Symbol.for("react.fragment"), ms = Symbol.for("react.strict_mode"), mi = Symbol.for("react.profiler"), Mu = Symbol.for("react.provider"), Ou = Symbol.for("react.context"), vs = Symbol.for("react.forward_ref"), vi = Symbol.for("react.suspense"), yi = Symbol.for("react.suspense_list"), ys = Symbol.for("react.memo"), pt = Symbol.for("react.lazy"), Au = Symbol.for("react.offscreen"), po = Symbol.iterator;
function Rn(e) {
  return e === null || typeof e != "object" ? null : (e = po && e[po] || e["@@iterator"], typeof e == "function" ? e : null);
}
var G = Object.assign, Hl;
function Un(e) {
  if (Hl === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    Hl = t && t[1] || "";
  }
  return `
` + Hl + e;
}
var Wl = !1;
function Ql(e, t) {
  if (!e || Wl) return "";
  Wl = !0;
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
`), s = l.length - 1, o = i.length - 1; 1 <= s && 0 <= o && l[s] !== i[o]; ) o--;
      for (; 1 <= s && 0 <= o; s--, o--) if (l[s] !== i[o]) {
        if (s !== 1 || o !== 1)
          do
            if (s--, o--, 0 > o || l[s] !== i[o]) {
              var a = `
` + l[s].replace(" at new ", " at ");
              return e.displayName && a.includes("<anonymous>") && (a = a.replace("<anonymous>", e.displayName)), a;
            }
          while (1 <= s && 0 <= o);
        break;
      }
    }
  } finally {
    Wl = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? Un(e) : "";
}
function mf(e) {
  switch (e.tag) {
    case 5:
      return Un(e.type);
    case 16:
      return Un("Lazy");
    case 13:
      return Un("Suspense");
    case 19:
      return Un("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = Ql(e.type, !1), e;
    case 11:
      return e = Ql(e.type.render, !1), e;
    case 1:
      return e = Ql(e.type, !0), e;
    default:
      return "";
  }
}
function gi(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case tn:
      return "Fragment";
    case en:
      return "Portal";
    case mi:
      return "Profiler";
    case ms:
      return "StrictMode";
    case vi:
      return "Suspense";
    case yi:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Ou:
      return (e.displayName || "Context") + ".Consumer";
    case Mu:
      return (e._context.displayName || "Context") + ".Provider";
    case vs:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case ys:
      return t = e.displayName || null, t !== null ? t : gi(e.type) || "Memo";
    case pt:
      t = e._payload, e = e._init;
      try {
        return gi(e(t));
      } catch {
      }
  }
  return null;
}
function vf(e) {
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
      return gi(t);
    case 8:
      return t === ms ? "StrictMode" : "Mode";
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
function _t(e) {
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
function Fu(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function yf(e) {
  var t = Fu(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
  if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
    var l = n.get, i = n.set;
    return Object.defineProperty(e, t, { configurable: !0, get: function() {
      return l.call(this);
    }, set: function(s) {
      r = "" + s, i.call(this, s);
    } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(s) {
      r = "" + s;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[t];
    } };
  }
}
function Er(e) {
  e._valueTracker || (e._valueTracker = yf(e));
}
function $u(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = Fu(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function el(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function xi(e, t) {
  var n = t.checked;
  return G({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function ho(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = _t(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function Uu(e, t) {
  t = t.checked, t != null && hs(e, "checked", t, !1);
}
function ki(e, t) {
  Uu(e, t);
  var n = _t(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? wi(e, t.type, n) : t.hasOwnProperty("defaultValue") && wi(e, t.type, _t(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function mo(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function wi(e, t, n) {
  (t !== "number" || el(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var Vn = Array.isArray;
function pn(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var l = 0; l < n.length; l++) t["$" + n[l]] = !0;
    for (n = 0; n < e.length; n++) l = t.hasOwnProperty("$" + e[n].value), e[n].selected !== l && (e[n].selected = l), l && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + _t(n), t = null, l = 0; l < e.length; l++) {
      if (e[l].value === n) {
        e[l].selected = !0, r && (e[l].defaultSelected = !0);
        return;
      }
      t !== null || e[l].disabled || (t = e[l]);
    }
    t !== null && (t.selected = !0);
  }
}
function Si(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(w(91));
  return G({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function vo(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(w(92));
      if (Vn(n)) {
        if (1 < n.length) throw Error(w(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: _t(n) };
}
function Vu(e, t) {
  var n = _t(t.value), r = _t(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function yo(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function Bu(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function Ni(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? Bu(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var jr, Hu = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, l) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, l);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (jr = jr || document.createElement("div"), jr.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = jr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; t.firstChild; ) e.appendChild(t.firstChild);
  }
});
function er(e, t) {
  if (t) {
    var n = e.firstChild;
    if (n && n === e.lastChild && n.nodeType === 3) {
      n.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var Wn = {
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
}, gf = ["Webkit", "ms", "Moz", "O"];
Object.keys(Wn).forEach(function(e) {
  gf.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Wn[t] = Wn[e];
  });
});
function Wu(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || Wn.hasOwnProperty(e) && Wn[e] ? ("" + t).trim() : t + "px";
}
function Qu(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, l = Wu(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, l) : e[n] = l;
  }
}
var xf = G({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function Ei(e, t) {
  if (t) {
    if (xf[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(w(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(w(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(w(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(w(62));
  }
}
function ji(e, t) {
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
var Ci = null;
function gs(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var _i = null, hn = null, mn = null;
function go(e) {
  if (e = xr(e)) {
    if (typeof _i != "function") throw Error(w(280));
    var t = e.stateNode;
    t && (t = Tl(t), _i(e.stateNode, e.type, t));
  }
}
function Gu(e) {
  hn ? mn ? mn.push(e) : mn = [e] : hn = e;
}
function Ku() {
  if (hn) {
    var e = hn, t = mn;
    if (mn = hn = null, go(e), t) for (e = 0; e < t.length; e++) go(t[e]);
  }
}
function Yu(e, t) {
  return e(t);
}
function Xu() {
}
var Gl = !1;
function Zu(e, t, n) {
  if (Gl) return e(t, n);
  Gl = !0;
  try {
    return Yu(e, t, n);
  } finally {
    Gl = !1, (hn !== null || mn !== null) && (Xu(), Ku());
  }
}
function tr(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = Tl(n);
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
  if (n && typeof n != "function") throw Error(w(231, t, typeof n));
  return n;
}
var Pi = !1;
if (tt) try {
  var In = {};
  Object.defineProperty(In, "passive", { get: function() {
    Pi = !0;
  } }), window.addEventListener("test", In, In), window.removeEventListener("test", In, In);
} catch {
  Pi = !1;
}
function kf(e, t, n, r, l, i, s, o, a) {
  var f = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, f);
  } catch (y) {
    this.onError(y);
  }
}
var Qn = !1, tl = null, nl = !1, zi = null, wf = { onError: function(e) {
  Qn = !0, tl = e;
} };
function Sf(e, t, n, r, l, i, s, o, a) {
  Qn = !1, tl = null, kf.apply(wf, arguments);
}
function Nf(e, t, n, r, l, i, s, o, a) {
  if (Sf.apply(this, arguments), Qn) {
    if (Qn) {
      var f = tl;
      Qn = !1, tl = null;
    } else throw Error(w(198));
    nl || (nl = !0, zi = f);
  }
}
function Yt(e) {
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
function Ju(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function xo(e) {
  if (Yt(e) !== e) throw Error(w(188));
}
function Ef(e) {
  var t = e.alternate;
  if (!t) {
    if (t = Yt(e), t === null) throw Error(w(188));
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
        if (i === n) return xo(l), e;
        if (i === r) return xo(l), t;
        i = i.sibling;
      }
      throw Error(w(188));
    }
    if (n.return !== r.return) n = l, r = i;
    else {
      for (var s = !1, o = l.child; o; ) {
        if (o === n) {
          s = !0, n = l, r = i;
          break;
        }
        if (o === r) {
          s = !0, r = l, n = i;
          break;
        }
        o = o.sibling;
      }
      if (!s) {
        for (o = i.child; o; ) {
          if (o === n) {
            s = !0, n = i, r = l;
            break;
          }
          if (o === r) {
            s = !0, r = i, n = l;
            break;
          }
          o = o.sibling;
        }
        if (!s) throw Error(w(189));
      }
    }
    if (n.alternate !== r) throw Error(w(190));
  }
  if (n.tag !== 3) throw Error(w(188));
  return n.stateNode.current === n ? e : t;
}
function qu(e) {
  return e = Ef(e), e !== null ? bu(e) : null;
}
function bu(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = bu(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var ea = we.unstable_scheduleCallback, ko = we.unstable_cancelCallback, jf = we.unstable_shouldYield, Cf = we.unstable_requestPaint, Y = we.unstable_now, _f = we.unstable_getCurrentPriorityLevel, xs = we.unstable_ImmediatePriority, ta = we.unstable_UserBlockingPriority, rl = we.unstable_NormalPriority, Pf = we.unstable_LowPriority, na = we.unstable_IdlePriority, _l = null, Qe = null;
function zf(e) {
  if (Qe && typeof Qe.onCommitFiberRoot == "function") try {
    Qe.onCommitFiberRoot(_l, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var Ae = Math.clz32 ? Math.clz32 : Rf, Lf = Math.log, Tf = Math.LN2;
function Rf(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Lf(e) / Tf | 0) | 0;
}
var Cr = 64, _r = 4194304;
function Bn(e) {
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
function ll(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, l = e.suspendedLanes, i = e.pingedLanes, s = n & 268435455;
  if (s !== 0) {
    var o = s & ~l;
    o !== 0 ? r = Bn(o) : (i &= s, i !== 0 && (r = Bn(i)));
  } else s = n & ~l, s !== 0 ? r = Bn(s) : i !== 0 && (r = Bn(i));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & l) && (l = r & -r, i = t & -t, l >= i || l === 16 && (i & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - Ae(t), l = 1 << n, r |= e[n], t &= ~l;
  return r;
}
function If(e, t) {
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
function Df(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, i = e.pendingLanes; 0 < i; ) {
    var s = 31 - Ae(i), o = 1 << s, a = l[s];
    a === -1 ? (!(o & n) || o & r) && (l[s] = If(o, t)) : a <= t && (e.expiredLanes |= o), i &= ~o;
  }
}
function Li(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function ra() {
  var e = Cr;
  return Cr <<= 1, !(Cr & 4194240) && (Cr = 64), e;
}
function Kl(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function yr(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - Ae(t), e[t] = n;
}
function Mf(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var l = 31 - Ae(n), i = 1 << l;
    t[l] = 0, r[l] = -1, e[l] = -1, n &= ~i;
  }
}
function ks(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - Ae(n), l = 1 << r;
    l & t | e[r] & t && (e[r] |= t), n &= ~l;
  }
}
var O = 0;
function la(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var ia, ws, sa, oa, ua, Ti = !1, Pr = [], xt = null, kt = null, wt = null, nr = /* @__PURE__ */ new Map(), rr = /* @__PURE__ */ new Map(), mt = [], Of = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function wo(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      xt = null;
      break;
    case "dragenter":
    case "dragleave":
      kt = null;
      break;
    case "mouseover":
    case "mouseout":
      wt = null;
      break;
    case "pointerover":
    case "pointerout":
      nr.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      rr.delete(t.pointerId);
  }
}
function Dn(e, t, n, r, l, i) {
  return e === null || e.nativeEvent !== i ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: i, targetContainers: [l] }, t !== null && (t = xr(t), t !== null && ws(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, l !== null && t.indexOf(l) === -1 && t.push(l), e);
}
function Af(e, t, n, r, l) {
  switch (t) {
    case "focusin":
      return xt = Dn(xt, e, t, n, r, l), !0;
    case "dragenter":
      return kt = Dn(kt, e, t, n, r, l), !0;
    case "mouseover":
      return wt = Dn(wt, e, t, n, r, l), !0;
    case "pointerover":
      var i = l.pointerId;
      return nr.set(i, Dn(nr.get(i) || null, e, t, n, r, l)), !0;
    case "gotpointercapture":
      return i = l.pointerId, rr.set(i, Dn(rr.get(i) || null, e, t, n, r, l)), !0;
  }
  return !1;
}
function aa(e) {
  var t = At(e.target);
  if (t !== null) {
    var n = Yt(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = Ju(n), t !== null) {
          e.blockedOn = t, ua(e.priority, function() {
            sa(n);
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
function Hr(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = Ri(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      Ci = r, n.target.dispatchEvent(r), Ci = null;
    } else return t = xr(n), t !== null && ws(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function So(e, t, n) {
  Hr(e) && n.delete(t);
}
function Ff() {
  Ti = !1, xt !== null && Hr(xt) && (xt = null), kt !== null && Hr(kt) && (kt = null), wt !== null && Hr(wt) && (wt = null), nr.forEach(So), rr.forEach(So);
}
function Mn(e, t) {
  e.blockedOn === t && (e.blockedOn = null, Ti || (Ti = !0, we.unstable_scheduleCallback(we.unstable_NormalPriority, Ff)));
}
function lr(e) {
  function t(l) {
    return Mn(l, e);
  }
  if (0 < Pr.length) {
    Mn(Pr[0], e);
    for (var n = 1; n < Pr.length; n++) {
      var r = Pr[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (xt !== null && Mn(xt, e), kt !== null && Mn(kt, e), wt !== null && Mn(wt, e), nr.forEach(t), rr.forEach(t), n = 0; n < mt.length; n++) r = mt[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < mt.length && (n = mt[0], n.blockedOn === null); ) aa(n), n.blockedOn === null && mt.shift();
}
var vn = it.ReactCurrentBatchConfig, il = !0;
function $f(e, t, n, r) {
  var l = O, i = vn.transition;
  vn.transition = null;
  try {
    O = 1, Ss(e, t, n, r);
  } finally {
    O = l, vn.transition = i;
  }
}
function Uf(e, t, n, r) {
  var l = O, i = vn.transition;
  vn.transition = null;
  try {
    O = 4, Ss(e, t, n, r);
  } finally {
    O = l, vn.transition = i;
  }
}
function Ss(e, t, n, r) {
  if (il) {
    var l = Ri(e, t, n, r);
    if (l === null) ri(e, t, r, sl, n), wo(e, r);
    else if (Af(l, e, t, n, r)) r.stopPropagation();
    else if (wo(e, r), t & 4 && -1 < Of.indexOf(e)) {
      for (; l !== null; ) {
        var i = xr(l);
        if (i !== null && ia(i), i = Ri(e, t, n, r), i === null && ri(e, t, r, sl, n), i === l) break;
        l = i;
      }
      l !== null && r.stopPropagation();
    } else ri(e, t, r, null, n);
  }
}
var sl = null;
function Ri(e, t, n, r) {
  if (sl = null, e = gs(r), e = At(e), e !== null) if (t = Yt(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = Ju(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return sl = e, null;
}
function ca(e) {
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
      switch (_f()) {
        case xs:
          return 1;
        case ta:
          return 4;
        case rl:
        case Pf:
          return 16;
        case na:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var yt = null, Ns = null, Wr = null;
function fa() {
  if (Wr) return Wr;
  var e, t = Ns, n = t.length, r, l = "value" in yt ? yt.value : yt.textContent, i = l.length;
  for (e = 0; e < n && t[e] === l[e]; e++) ;
  var s = n - e;
  for (r = 1; r <= s && t[n - r] === l[i - r]; r++) ;
  return Wr = l.slice(e, 1 < r ? 1 - r : void 0);
}
function Qr(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function zr() {
  return !0;
}
function No() {
  return !1;
}
function Ne(e) {
  function t(n, r, l, i, s) {
    this._reactName = n, this._targetInst = l, this.type = r, this.nativeEvent = i, this.target = s, this.currentTarget = null;
    for (var o in e) e.hasOwnProperty(o) && (n = e[o], this[o] = n ? n(i) : i[o]);
    return this.isDefaultPrevented = (i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1) ? zr : No, this.isPropagationStopped = No, this;
  }
  return G(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = zr);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = zr);
  }, persist: function() {
  }, isPersistent: zr }), t;
}
var Pn = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, Es = Ne(Pn), gr = G({}, Pn, { view: 0, detail: 0 }), Vf = Ne(gr), Yl, Xl, On, Pl = G({}, gr, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: js, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== On && (On && e.type === "mousemove" ? (Yl = e.screenX - On.screenX, Xl = e.screenY - On.screenY) : Xl = Yl = 0, On = e), Yl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : Xl;
} }), Eo = Ne(Pl), Bf = G({}, Pl, { dataTransfer: 0 }), Hf = Ne(Bf), Wf = G({}, gr, { relatedTarget: 0 }), Zl = Ne(Wf), Qf = G({}, Pn, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), Gf = Ne(Qf), Kf = G({}, Pn, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), Yf = Ne(Kf), Xf = G({}, Pn, { data: 0 }), jo = Ne(Xf), Zf = {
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
}, Jf = {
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
}, qf = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function bf(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = qf[e]) ? !!t[e] : !1;
}
function js() {
  return bf;
}
var ed = G({}, gr, { key: function(e) {
  if (e.key) {
    var t = Zf[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Qr(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Jf[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: js, charCode: function(e) {
  return e.type === "keypress" ? Qr(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Qr(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), td = Ne(ed), nd = G({}, Pl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), Co = Ne(nd), rd = G({}, gr, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: js }), ld = Ne(rd), id = G({}, Pn, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), sd = Ne(id), od = G({}, Pl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), ud = Ne(od), ad = [9, 13, 27, 32], Cs = tt && "CompositionEvent" in window, Gn = null;
tt && "documentMode" in document && (Gn = document.documentMode);
var cd = tt && "TextEvent" in window && !Gn, da = tt && (!Cs || Gn && 8 < Gn && 11 >= Gn), _o = " ", Po = !1;
function pa(e, t) {
  switch (e) {
    case "keyup":
      return ad.indexOf(t.keyCode) !== -1;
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
function ha(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var nn = !1;
function fd(e, t) {
  switch (e) {
    case "compositionend":
      return ha(t);
    case "keypress":
      return t.which !== 32 ? null : (Po = !0, _o);
    case "textInput":
      return e = t.data, e === _o && Po ? null : e;
    default:
      return null;
  }
}
function dd(e, t) {
  if (nn) return e === "compositionend" || !Cs && pa(e, t) ? (e = fa(), Wr = Ns = yt = null, nn = !1, e) : null;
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
      return da && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var pd = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function zo(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!pd[e.type] : t === "textarea";
}
function ma(e, t, n, r) {
  Gu(r), t = ol(t, "onChange"), 0 < t.length && (n = new Es("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var Kn = null, ir = null;
function hd(e) {
  Ca(e, 0);
}
function zl(e) {
  var t = sn(e);
  if ($u(t)) return e;
}
function md(e, t) {
  if (e === "change") return t;
}
var va = !1;
if (tt) {
  var Jl;
  if (tt) {
    var ql = "oninput" in document;
    if (!ql) {
      var Lo = document.createElement("div");
      Lo.setAttribute("oninput", "return;"), ql = typeof Lo.oninput == "function";
    }
    Jl = ql;
  } else Jl = !1;
  va = Jl && (!document.documentMode || 9 < document.documentMode);
}
function To() {
  Kn && (Kn.detachEvent("onpropertychange", ya), ir = Kn = null);
}
function ya(e) {
  if (e.propertyName === "value" && zl(ir)) {
    var t = [];
    ma(t, ir, e, gs(e)), Zu(hd, t);
  }
}
function vd(e, t, n) {
  e === "focusin" ? (To(), Kn = t, ir = n, Kn.attachEvent("onpropertychange", ya)) : e === "focusout" && To();
}
function yd(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return zl(ir);
}
function gd(e, t) {
  if (e === "click") return zl(t);
}
function xd(e, t) {
  if (e === "input" || e === "change") return zl(t);
}
function kd(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var $e = typeof Object.is == "function" ? Object.is : kd;
function sr(e, t) {
  if ($e(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var l = n[r];
    if (!hi.call(t, l) || !$e(e[l], t[l])) return !1;
  }
  return !0;
}
function Ro(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function Io(e, t) {
  var n = Ro(e);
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
    n = Ro(n);
  }
}
function ga(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ga(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function xa() {
  for (var e = window, t = el(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = el(e.document);
  }
  return t;
}
function _s(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function wd(e) {
  var t = xa(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && ga(n.ownerDocument.documentElement, n)) {
    if (r !== null && _s(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var l = n.textContent.length, i = Math.min(r.start, l);
        r = r.end === void 0 ? i : Math.min(r.end, l), !e.extend && i > r && (l = r, r = i, i = l), l = Io(n, i);
        var s = Io(
          n,
          r
        );
        l && s && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== s.node || e.focusOffset !== s.offset) && (t = t.createRange(), t.setStart(l.node, l.offset), e.removeAllRanges(), i > r ? (e.addRange(t), e.extend(s.node, s.offset)) : (t.setEnd(s.node, s.offset), e.addRange(t)));
      }
    }
    for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var Sd = tt && "documentMode" in document && 11 >= document.documentMode, rn = null, Ii = null, Yn = null, Di = !1;
function Do(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  Di || rn == null || rn !== el(r) || (r = rn, "selectionStart" in r && _s(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), Yn && sr(Yn, r) || (Yn = r, r = ol(Ii, "onSelect"), 0 < r.length && (t = new Es("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = rn)));
}
function Lr(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var ln = { animationend: Lr("Animation", "AnimationEnd"), animationiteration: Lr("Animation", "AnimationIteration"), animationstart: Lr("Animation", "AnimationStart"), transitionend: Lr("Transition", "TransitionEnd") }, bl = {}, ka = {};
tt && (ka = document.createElement("div").style, "AnimationEvent" in window || (delete ln.animationend.animation, delete ln.animationiteration.animation, delete ln.animationstart.animation), "TransitionEvent" in window || delete ln.transitionend.transition);
function Ll(e) {
  if (bl[e]) return bl[e];
  if (!ln[e]) return e;
  var t = ln[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in ka) return bl[e] = t[n];
  return e;
}
var wa = Ll("animationend"), Sa = Ll("animationiteration"), Na = Ll("animationstart"), Ea = Ll("transitionend"), ja = /* @__PURE__ */ new Map(), Mo = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function zt(e, t) {
  ja.set(e, t), Kt(t, [e]);
}
for (var ei = 0; ei < Mo.length; ei++) {
  var ti = Mo[ei], Nd = ti.toLowerCase(), Ed = ti[0].toUpperCase() + ti.slice(1);
  zt(Nd, "on" + Ed);
}
zt(wa, "onAnimationEnd");
zt(Sa, "onAnimationIteration");
zt(Na, "onAnimationStart");
zt("dblclick", "onDoubleClick");
zt("focusin", "onFocus");
zt("focusout", "onBlur");
zt(Ea, "onTransitionEnd");
kn("onMouseEnter", ["mouseout", "mouseover"]);
kn("onMouseLeave", ["mouseout", "mouseover"]);
kn("onPointerEnter", ["pointerout", "pointerover"]);
kn("onPointerLeave", ["pointerout", "pointerover"]);
Kt("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Kt("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Kt("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Kt("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Kt("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Kt("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var Hn = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), jd = new Set("cancel close invalid load scroll toggle".split(" ").concat(Hn));
function Oo(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, Nf(r, t, void 0, e), e.currentTarget = null;
}
function Ca(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], l = r.event;
    r = r.listeners;
    e: {
      var i = void 0;
      if (t) for (var s = r.length - 1; 0 <= s; s--) {
        var o = r[s], a = o.instance, f = o.currentTarget;
        if (o = o.listener, a !== i && l.isPropagationStopped()) break e;
        Oo(l, o, f), i = a;
      }
      else for (s = 0; s < r.length; s++) {
        if (o = r[s], a = o.instance, f = o.currentTarget, o = o.listener, a !== i && l.isPropagationStopped()) break e;
        Oo(l, o, f), i = a;
      }
    }
  }
  if (nl) throw e = zi, nl = !1, zi = null, e;
}
function U(e, t) {
  var n = t[$i];
  n === void 0 && (n = t[$i] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (_a(t, e, 2, !1), n.add(r));
}
function ni(e, t, n) {
  var r = 0;
  t && (r |= 4), _a(n, e, r, t);
}
var Tr = "_reactListening" + Math.random().toString(36).slice(2);
function or(e) {
  if (!e[Tr]) {
    e[Tr] = !0, Du.forEach(function(n) {
      n !== "selectionchange" && (jd.has(n) || ni(n, !1, e), ni(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[Tr] || (t[Tr] = !0, ni("selectionchange", !1, t));
  }
}
function _a(e, t, n, r) {
  switch (ca(t)) {
    case 1:
      var l = $f;
      break;
    case 4:
      l = Uf;
      break;
    default:
      l = Ss;
  }
  n = l.bind(null, t, n, e), l = void 0, !Pi || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: l }) : e.addEventListener(t, n, !0) : l !== void 0 ? e.addEventListener(t, n, { passive: l }) : e.addEventListener(t, n, !1);
}
function ri(e, t, n, r, l) {
  var i = r;
  if (!(t & 1) && !(t & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var s = r.tag;
    if (s === 3 || s === 4) {
      var o = r.stateNode.containerInfo;
      if (o === l || o.nodeType === 8 && o.parentNode === l) break;
      if (s === 4) for (s = r.return; s !== null; ) {
        var a = s.tag;
        if ((a === 3 || a === 4) && (a = s.stateNode.containerInfo, a === l || a.nodeType === 8 && a.parentNode === l)) return;
        s = s.return;
      }
      for (; o !== null; ) {
        if (s = At(o), s === null) return;
        if (a = s.tag, a === 5 || a === 6) {
          r = i = s;
          continue e;
        }
        o = o.parentNode;
      }
    }
    r = r.return;
  }
  Zu(function() {
    var f = i, y = gs(n), h = [];
    e: {
      var m = ja.get(e);
      if (m !== void 0) {
        var k = Es, v = e;
        switch (e) {
          case "keypress":
            if (Qr(n) === 0) break e;
          case "keydown":
          case "keyup":
            k = td;
            break;
          case "focusin":
            v = "focus", k = Zl;
            break;
          case "focusout":
            v = "blur", k = Zl;
            break;
          case "beforeblur":
          case "afterblur":
            k = Zl;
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
            k = Eo;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            k = Hf;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            k = ld;
            break;
          case wa:
          case Sa:
          case Na:
            k = Gf;
            break;
          case Ea:
            k = sd;
            break;
          case "scroll":
            k = Vf;
            break;
          case "wheel":
            k = ud;
            break;
          case "copy":
          case "cut":
          case "paste":
            k = Yf;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            k = Co;
        }
        var g = (t & 4) !== 0, z = !g && e === "scroll", d = g ? m !== null ? m + "Capture" : null : m;
        g = [];
        for (var c = f, p; c !== null; ) {
          p = c;
          var x = p.stateNode;
          if (p.tag === 5 && x !== null && (p = x, d !== null && (x = tr(c, d), x != null && g.push(ur(c, x, p)))), z) break;
          c = c.return;
        }
        0 < g.length && (m = new k(m, v, null, n, y), h.push({ event: m, listeners: g }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (m = e === "mouseover" || e === "pointerover", k = e === "mouseout" || e === "pointerout", m && n !== Ci && (v = n.relatedTarget || n.fromElement) && (At(v) || v[nt])) break e;
        if ((k || m) && (m = y.window === y ? y : (m = y.ownerDocument) ? m.defaultView || m.parentWindow : window, k ? (v = n.relatedTarget || n.toElement, k = f, v = v ? At(v) : null, v !== null && (z = Yt(v), v !== z || v.tag !== 5 && v.tag !== 6) && (v = null)) : (k = null, v = f), k !== v)) {
          if (g = Eo, x = "onMouseLeave", d = "onMouseEnter", c = "mouse", (e === "pointerout" || e === "pointerover") && (g = Co, x = "onPointerLeave", d = "onPointerEnter", c = "pointer"), z = k == null ? m : sn(k), p = v == null ? m : sn(v), m = new g(x, c + "leave", k, n, y), m.target = z, m.relatedTarget = p, x = null, At(y) === f && (g = new g(d, c + "enter", v, n, y), g.target = p, g.relatedTarget = z, x = g), z = x, k && v) t: {
            for (g = k, d = v, c = 0, p = g; p; p = bt(p)) c++;
            for (p = 0, x = d; x; x = bt(x)) p++;
            for (; 0 < c - p; ) g = bt(g), c--;
            for (; 0 < p - c; ) d = bt(d), p--;
            for (; c--; ) {
              if (g === d || d !== null && g === d.alternate) break t;
              g = bt(g), d = bt(d);
            }
            g = null;
          }
          else g = null;
          k !== null && Ao(h, m, k, g, !1), v !== null && z !== null && Ao(h, z, v, g, !0);
        }
      }
      e: {
        if (m = f ? sn(f) : window, k = m.nodeName && m.nodeName.toLowerCase(), k === "select" || k === "input" && m.type === "file") var S = md;
        else if (zo(m)) if (va) S = xd;
        else {
          S = yd;
          var j = vd;
        }
        else (k = m.nodeName) && k.toLowerCase() === "input" && (m.type === "checkbox" || m.type === "radio") && (S = gd);
        if (S && (S = S(e, f))) {
          ma(h, S, n, y);
          break e;
        }
        j && j(e, m, f), e === "focusout" && (j = m._wrapperState) && j.controlled && m.type === "number" && wi(m, "number", m.value);
      }
      switch (j = f ? sn(f) : window, e) {
        case "focusin":
          (zo(j) || j.contentEditable === "true") && (rn = j, Ii = f, Yn = null);
          break;
        case "focusout":
          Yn = Ii = rn = null;
          break;
        case "mousedown":
          Di = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          Di = !1, Do(h, n, y);
          break;
        case "selectionchange":
          if (Sd) break;
        case "keydown":
        case "keyup":
          Do(h, n, y);
      }
      var C;
      if (Cs) e: {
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
      else nn ? pa(e, n) && (_ = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (_ = "onCompositionStart");
      _ && (da && n.locale !== "ko" && (nn || _ !== "onCompositionStart" ? _ === "onCompositionEnd" && nn && (C = fa()) : (yt = y, Ns = "value" in yt ? yt.value : yt.textContent, nn = !0)), j = ol(f, _), 0 < j.length && (_ = new jo(_, e, null, n, y), h.push({ event: _, listeners: j }), C ? _.data = C : (C = ha(n), C !== null && (_.data = C)))), (C = cd ? fd(e, n) : dd(e, n)) && (f = ol(f, "onBeforeInput"), 0 < f.length && (y = new jo("onBeforeInput", "beforeinput", null, n, y), h.push({ event: y, listeners: f }), y.data = C));
    }
    Ca(h, t);
  });
}
function ur(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function ol(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var l = e, i = l.stateNode;
    l.tag === 5 && i !== null && (l = i, i = tr(e, n), i != null && r.unshift(ur(e, i, l)), i = tr(e, t), i != null && r.push(ur(e, i, l))), e = e.return;
  }
  return r;
}
function bt(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function Ao(e, t, n, r, l) {
  for (var i = t._reactName, s = []; n !== null && n !== r; ) {
    var o = n, a = o.alternate, f = o.stateNode;
    if (a !== null && a === r) break;
    o.tag === 5 && f !== null && (o = f, l ? (a = tr(n, i), a != null && s.unshift(ur(n, a, o))) : l || (a = tr(n, i), a != null && s.push(ur(n, a, o)))), n = n.return;
  }
  s.length !== 0 && e.push({ event: t, listeners: s });
}
var Cd = /\r\n?/g, _d = /\u0000|\uFFFD/g;
function Fo(e) {
  return (typeof e == "string" ? e : "" + e).replace(Cd, `
`).replace(_d, "");
}
function Rr(e, t, n) {
  if (t = Fo(t), Fo(e) !== t && n) throw Error(w(425));
}
function ul() {
}
var Mi = null, Oi = null;
function Ai(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var Fi = typeof setTimeout == "function" ? setTimeout : void 0, Pd = typeof clearTimeout == "function" ? clearTimeout : void 0, $o = typeof Promise == "function" ? Promise : void 0, zd = typeof queueMicrotask == "function" ? queueMicrotask : typeof $o < "u" ? function(e) {
  return $o.resolve(null).then(e).catch(Ld);
} : Fi;
function Ld(e) {
  setTimeout(function() {
    throw e;
  });
}
function li(e, t) {
  var n = t, r = 0;
  do {
    var l = n.nextSibling;
    if (e.removeChild(n), l && l.nodeType === 8) if (n = l.data, n === "/$") {
      if (r === 0) {
        e.removeChild(l), lr(t);
        return;
      }
      r--;
    } else n !== "$" && n !== "$?" && n !== "$!" || r++;
    n = l;
  } while (n);
  lr(t);
}
function St(e) {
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
function Uo(e) {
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
var zn = Math.random().toString(36).slice(2), We = "__reactFiber$" + zn, ar = "__reactProps$" + zn, nt = "__reactContainer$" + zn, $i = "__reactEvents$" + zn, Td = "__reactListeners$" + zn, Rd = "__reactHandles$" + zn;
function At(e) {
  var t = e[We];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[nt] || n[We]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Uo(e); e !== null; ) {
        if (n = e[We]) return n;
        e = Uo(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function xr(e) {
  return e = e[We] || e[nt], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function sn(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(w(33));
}
function Tl(e) {
  return e[ar] || null;
}
var Ui = [], on = -1;
function Lt(e) {
  return { current: e };
}
function V(e) {
  0 > on || (e.current = Ui[on], Ui[on] = null, on--);
}
function F(e, t) {
  on++, Ui[on] = e.current, e.current = t;
}
var Pt = {}, se = Lt(Pt), he = Lt(!1), Bt = Pt;
function wn(e, t) {
  var n = e.type.contextTypes;
  if (!n) return Pt;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var l = {}, i;
  for (i in n) l[i] = t[i];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = l), l;
}
function me(e) {
  return e = e.childContextTypes, e != null;
}
function al() {
  V(he), V(se);
}
function Vo(e, t, n) {
  if (se.current !== Pt) throw Error(w(168));
  F(se, t), F(he, n);
}
function Pa(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var l in r) if (!(l in t)) throw Error(w(108, vf(e) || "Unknown", l));
  return G({}, n, r);
}
function cl(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || Pt, Bt = se.current, F(se, e), F(he, he.current), !0;
}
function Bo(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(w(169));
  n ? (e = Pa(e, t, Bt), r.__reactInternalMemoizedMergedChildContext = e, V(he), V(se), F(se, e)) : V(he), F(he, n);
}
var Je = null, Rl = !1, ii = !1;
function za(e) {
  Je === null ? Je = [e] : Je.push(e);
}
function Id(e) {
  Rl = !0, za(e);
}
function Tt() {
  if (!ii && Je !== null) {
    ii = !0;
    var e = 0, t = O;
    try {
      var n = Je;
      for (O = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      Je = null, Rl = !1;
    } catch (l) {
      throw Je !== null && (Je = Je.slice(e + 1)), ea(xs, Tt), l;
    } finally {
      O = t, ii = !1;
    }
  }
  return null;
}
var un = [], an = 0, fl = null, dl = 0, je = [], Ce = 0, Ht = null, qe = 1, be = "";
function Mt(e, t) {
  un[an++] = dl, un[an++] = fl, fl = e, dl = t;
}
function La(e, t, n) {
  je[Ce++] = qe, je[Ce++] = be, je[Ce++] = Ht, Ht = e;
  var r = qe;
  e = be;
  var l = 32 - Ae(r) - 1;
  r &= ~(1 << l), n += 1;
  var i = 32 - Ae(t) + l;
  if (30 < i) {
    var s = l - l % 5;
    i = (r & (1 << s) - 1).toString(32), r >>= s, l -= s, qe = 1 << 32 - Ae(t) + l | n << l | r, be = i + e;
  } else qe = 1 << i | n << l | r, be = e;
}
function Ps(e) {
  e.return !== null && (Mt(e, 1), La(e, 1, 0));
}
function zs(e) {
  for (; e === fl; ) fl = un[--an], un[an] = null, dl = un[--an], un[an] = null;
  for (; e === Ht; ) Ht = je[--Ce], je[Ce] = null, be = je[--Ce], je[Ce] = null, qe = je[--Ce], je[Ce] = null;
}
var ke = null, xe = null, H = !1, Oe = null;
function Ta(e, t) {
  var n = _e(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function Ho(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, ke = e, xe = St(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, ke = e, xe = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = Ht !== null ? { id: qe, overflow: be } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = _e(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, ke = e, xe = null, !0) : !1;
    default:
      return !1;
  }
}
function Vi(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function Bi(e) {
  if (H) {
    var t = xe;
    if (t) {
      var n = t;
      if (!Ho(e, t)) {
        if (Vi(e)) throw Error(w(418));
        t = St(n.nextSibling);
        var r = ke;
        t && Ho(e, t) ? Ta(r, n) : (e.flags = e.flags & -4097 | 2, H = !1, ke = e);
      }
    } else {
      if (Vi(e)) throw Error(w(418));
      e.flags = e.flags & -4097 | 2, H = !1, ke = e;
    }
  }
}
function Wo(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  ke = e;
}
function Ir(e) {
  if (e !== ke) return !1;
  if (!H) return Wo(e), H = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Ai(e.type, e.memoizedProps)), t && (t = xe)) {
    if (Vi(e)) throw Ra(), Error(w(418));
    for (; t; ) Ta(e, t), t = St(t.nextSibling);
  }
  if (Wo(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(w(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              xe = St(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      xe = null;
    }
  } else xe = ke ? St(e.stateNode.nextSibling) : null;
  return !0;
}
function Ra() {
  for (var e = xe; e; ) e = St(e.nextSibling);
}
function Sn() {
  xe = ke = null, H = !1;
}
function Ls(e) {
  Oe === null ? Oe = [e] : Oe.push(e);
}
var Dd = it.ReactCurrentBatchConfig;
function An(e, t, n) {
  if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (n._owner) {
      if (n = n._owner, n) {
        if (n.tag !== 1) throw Error(w(309));
        var r = n.stateNode;
      }
      if (!r) throw Error(w(147, e));
      var l = r, i = "" + e;
      return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === i ? t.ref : (t = function(s) {
        var o = l.refs;
        s === null ? delete o[i] : o[i] = s;
      }, t._stringRef = i, t);
    }
    if (typeof e != "string") throw Error(w(284));
    if (!n._owner) throw Error(w(290, e));
  }
  return e;
}
function Dr(e, t) {
  throw e = Object.prototype.toString.call(t), Error(w(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function Qo(e) {
  var t = e._init;
  return t(e._payload);
}
function Ia(e) {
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
    return d = Ct(d, c), d.index = 0, d.sibling = null, d;
  }
  function i(d, c, p) {
    return d.index = p, e ? (p = d.alternate, p !== null ? (p = p.index, p < c ? (d.flags |= 2, c) : p) : (d.flags |= 2, c)) : (d.flags |= 1048576, c);
  }
  function s(d) {
    return e && d.alternate === null && (d.flags |= 2), d;
  }
  function o(d, c, p, x) {
    return c === null || c.tag !== 6 ? (c = di(p, d.mode, x), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function a(d, c, p, x) {
    var S = p.type;
    return S === tn ? y(d, c, p.props.children, x, p.key) : c !== null && (c.elementType === S || typeof S == "object" && S !== null && S.$$typeof === pt && Qo(S) === c.type) ? (x = l(c, p.props), x.ref = An(d, c, p), x.return = d, x) : (x = qr(p.type, p.key, p.props, null, d.mode, x), x.ref = An(d, c, p), x.return = d, x);
  }
  function f(d, c, p, x) {
    return c === null || c.tag !== 4 || c.stateNode.containerInfo !== p.containerInfo || c.stateNode.implementation !== p.implementation ? (c = pi(p, d.mode, x), c.return = d, c) : (c = l(c, p.children || []), c.return = d, c);
  }
  function y(d, c, p, x, S) {
    return c === null || c.tag !== 7 ? (c = Vt(p, d.mode, x, S), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function h(d, c, p) {
    if (typeof c == "string" && c !== "" || typeof c == "number") return c = di("" + c, d.mode, p), c.return = d, c;
    if (typeof c == "object" && c !== null) {
      switch (c.$$typeof) {
        case Nr:
          return p = qr(c.type, c.key, c.props, null, d.mode, p), p.ref = An(d, null, c), p.return = d, p;
        case en:
          return c = pi(c, d.mode, p), c.return = d, c;
        case pt:
          var x = c._init;
          return h(d, x(c._payload), p);
      }
      if (Vn(c) || Rn(c)) return c = Vt(c, d.mode, p, null), c.return = d, c;
      Dr(d, c);
    }
    return null;
  }
  function m(d, c, p, x) {
    var S = c !== null ? c.key : null;
    if (typeof p == "string" && p !== "" || typeof p == "number") return S !== null ? null : o(d, c, "" + p, x);
    if (typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case Nr:
          return p.key === S ? a(d, c, p, x) : null;
        case en:
          return p.key === S ? f(d, c, p, x) : null;
        case pt:
          return S = p._init, m(
            d,
            c,
            S(p._payload),
            x
          );
      }
      if (Vn(p) || Rn(p)) return S !== null ? null : y(d, c, p, x, null);
      Dr(d, p);
    }
    return null;
  }
  function k(d, c, p, x, S) {
    if (typeof x == "string" && x !== "" || typeof x == "number") return d = d.get(p) || null, o(c, d, "" + x, S);
    if (typeof x == "object" && x !== null) {
      switch (x.$$typeof) {
        case Nr:
          return d = d.get(x.key === null ? p : x.key) || null, a(c, d, x, S);
        case en:
          return d = d.get(x.key === null ? p : x.key) || null, f(c, d, x, S);
        case pt:
          var j = x._init;
          return k(d, c, p, j(x._payload), S);
      }
      if (Vn(x) || Rn(x)) return d = d.get(p) || null, y(c, d, x, S, null);
      Dr(c, x);
    }
    return null;
  }
  function v(d, c, p, x) {
    for (var S = null, j = null, C = c, _ = c = 0, $ = null; C !== null && _ < p.length; _++) {
      C.index > _ ? ($ = C, C = null) : $ = C.sibling;
      var R = m(d, C, p[_], x);
      if (R === null) {
        C === null && (C = $);
        break;
      }
      e && C && R.alternate === null && t(d, C), c = i(R, c, _), j === null ? S = R : j.sibling = R, j = R, C = $;
    }
    if (_ === p.length) return n(d, C), H && Mt(d, _), S;
    if (C === null) {
      for (; _ < p.length; _++) C = h(d, p[_], x), C !== null && (c = i(C, c, _), j === null ? S = C : j.sibling = C, j = C);
      return H && Mt(d, _), S;
    }
    for (C = r(d, C); _ < p.length; _++) $ = k(C, d, _, p[_], x), $ !== null && (e && $.alternate !== null && C.delete($.key === null ? _ : $.key), c = i($, c, _), j === null ? S = $ : j.sibling = $, j = $);
    return e && C.forEach(function(ye) {
      return t(d, ye);
    }), H && Mt(d, _), S;
  }
  function g(d, c, p, x) {
    var S = Rn(p);
    if (typeof S != "function") throw Error(w(150));
    if (p = S.call(p), p == null) throw Error(w(151));
    for (var j = S = null, C = c, _ = c = 0, $ = null, R = p.next(); C !== null && !R.done; _++, R = p.next()) {
      C.index > _ ? ($ = C, C = null) : $ = C.sibling;
      var ye = m(d, C, R.value, x);
      if (ye === null) {
        C === null && (C = $);
        break;
      }
      e && C && ye.alternate === null && t(d, C), c = i(ye, c, _), j === null ? S = ye : j.sibling = ye, j = ye, C = $;
    }
    if (R.done) return n(
      d,
      C
    ), H && Mt(d, _), S;
    if (C === null) {
      for (; !R.done; _++, R = p.next()) R = h(d, R.value, x), R !== null && (c = i(R, c, _), j === null ? S = R : j.sibling = R, j = R);
      return H && Mt(d, _), S;
    }
    for (C = r(d, C); !R.done; _++, R = p.next()) R = k(C, d, _, R.value, x), R !== null && (e && R.alternate !== null && C.delete(R.key === null ? _ : R.key), c = i(R, c, _), j === null ? S = R : j.sibling = R, j = R);
    return e && C.forEach(function(Xe) {
      return t(d, Xe);
    }), H && Mt(d, _), S;
  }
  function z(d, c, p, x) {
    if (typeof p == "object" && p !== null && p.type === tn && p.key === null && (p = p.props.children), typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case Nr:
          e: {
            for (var S = p.key, j = c; j !== null; ) {
              if (j.key === S) {
                if (S = p.type, S === tn) {
                  if (j.tag === 7) {
                    n(d, j.sibling), c = l(j, p.props.children), c.return = d, d = c;
                    break e;
                  }
                } else if (j.elementType === S || typeof S == "object" && S !== null && S.$$typeof === pt && Qo(S) === j.type) {
                  n(d, j.sibling), c = l(j, p.props), c.ref = An(d, j, p), c.return = d, d = c;
                  break e;
                }
                n(d, j);
                break;
              } else t(d, j);
              j = j.sibling;
            }
            p.type === tn ? (c = Vt(p.props.children, d.mode, x, p.key), c.return = d, d = c) : (x = qr(p.type, p.key, p.props, null, d.mode, x), x.ref = An(d, c, p), x.return = d, d = x);
          }
          return s(d);
        case en:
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
            c = pi(p, d.mode, x), c.return = d, d = c;
          }
          return s(d);
        case pt:
          return j = p._init, z(d, c, j(p._payload), x);
      }
      if (Vn(p)) return v(d, c, p, x);
      if (Rn(p)) return g(d, c, p, x);
      Dr(d, p);
    }
    return typeof p == "string" && p !== "" || typeof p == "number" ? (p = "" + p, c !== null && c.tag === 6 ? (n(d, c.sibling), c = l(c, p), c.return = d, d = c) : (n(d, c), c = di(p, d.mode, x), c.return = d, d = c), s(d)) : n(d, c);
  }
  return z;
}
var Nn = Ia(!0), Da = Ia(!1), pl = Lt(null), hl = null, cn = null, Ts = null;
function Rs() {
  Ts = cn = hl = null;
}
function Is(e) {
  var t = pl.current;
  V(pl), e._currentValue = t;
}
function Hi(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function yn(e, t) {
  hl = e, Ts = cn = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (pe = !0), e.firstContext = null);
}
function ze(e) {
  var t = e._currentValue;
  if (Ts !== e) if (e = { context: e, memoizedValue: t, next: null }, cn === null) {
    if (hl === null) throw Error(w(308));
    cn = e, hl.dependencies = { lanes: 0, firstContext: e };
  } else cn = cn.next = e;
  return t;
}
var Ft = null;
function Ds(e) {
  Ft === null ? Ft = [e] : Ft.push(e);
}
function Ma(e, t, n, r) {
  var l = t.interleaved;
  return l === null ? (n.next = n, Ds(t)) : (n.next = l.next, l.next = n), t.interleaved = n, rt(e, r);
}
function rt(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var ht = !1;
function Ms(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function Oa(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function et(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function Nt(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, M & 2) {
    var l = r.pending;
    return l === null ? t.next = t : (t.next = l.next, l.next = t), r.pending = t, rt(e, n);
  }
  return l = r.interleaved, l === null ? (t.next = t, Ds(r)) : (t.next = l.next, l.next = t), r.interleaved = t, rt(e, n);
}
function Gr(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, ks(e, n);
  }
}
function Go(e, t) {
  var n = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, n === r)) {
    var l = null, i = null;
    if (n = n.firstBaseUpdate, n !== null) {
      do {
        var s = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
        i === null ? l = i = s : i = i.next = s, n = n.next;
      } while (n !== null);
      i === null ? l = i = t : i = i.next = t;
    } else l = i = t;
    n = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: i, shared: r.shared, effects: r.effects }, e.updateQueue = n;
    return;
  }
  e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
}
function ml(e, t, n, r) {
  var l = e.updateQueue;
  ht = !1;
  var i = l.firstBaseUpdate, s = l.lastBaseUpdate, o = l.shared.pending;
  if (o !== null) {
    l.shared.pending = null;
    var a = o, f = a.next;
    a.next = null, s === null ? i = f : s.next = f, s = a;
    var y = e.alternate;
    y !== null && (y = y.updateQueue, o = y.lastBaseUpdate, o !== s && (o === null ? y.firstBaseUpdate = f : o.next = f, y.lastBaseUpdate = a));
  }
  if (i !== null) {
    var h = l.baseState;
    s = 0, y = f = a = null, o = i;
    do {
      var m = o.lane, k = o.eventTime;
      if ((r & m) === m) {
        y !== null && (y = y.next = {
          eventTime: k,
          lane: 0,
          tag: o.tag,
          payload: o.payload,
          callback: o.callback,
          next: null
        });
        e: {
          var v = e, g = o;
          switch (m = t, k = n, g.tag) {
            case 1:
              if (v = g.payload, typeof v == "function") {
                h = v.call(k, h, m);
                break e;
              }
              h = v;
              break e;
            case 3:
              v.flags = v.flags & -65537 | 128;
            case 0:
              if (v = g.payload, m = typeof v == "function" ? v.call(k, h, m) : v, m == null) break e;
              h = G({}, h, m);
              break e;
            case 2:
              ht = !0;
          }
        }
        o.callback !== null && o.lane !== 0 && (e.flags |= 64, m = l.effects, m === null ? l.effects = [o] : m.push(o));
      } else k = { eventTime: k, lane: m, tag: o.tag, payload: o.payload, callback: o.callback, next: null }, y === null ? (f = y = k, a = h) : y = y.next = k, s |= m;
      if (o = o.next, o === null) {
        if (o = l.shared.pending, o === null) break;
        m = o, o = m.next, m.next = null, l.lastBaseUpdate = m, l.shared.pending = null;
      }
    } while (!0);
    if (y === null && (a = h), l.baseState = a, l.firstBaseUpdate = f, l.lastBaseUpdate = y, t = l.shared.interleaved, t !== null) {
      l = t;
      do
        s |= l.lane, l = l.next;
      while (l !== t);
    } else i === null && (l.shared.lanes = 0);
    Qt |= s, e.lanes = s, e.memoizedState = h;
  }
}
function Ko(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], l = r.callback;
    if (l !== null) {
      if (r.callback = null, r = n, typeof l != "function") throw Error(w(191, l));
      l.call(r);
    }
  }
}
var kr = {}, Ge = Lt(kr), cr = Lt(kr), fr = Lt(kr);
function $t(e) {
  if (e === kr) throw Error(w(174));
  return e;
}
function Os(e, t) {
  switch (F(fr, t), F(cr, e), F(Ge, kr), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : Ni(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = Ni(t, e);
  }
  V(Ge), F(Ge, t);
}
function En() {
  V(Ge), V(cr), V(fr);
}
function Aa(e) {
  $t(fr.current);
  var t = $t(Ge.current), n = Ni(t, e.type);
  t !== n && (F(cr, e), F(Ge, n));
}
function As(e) {
  cr.current === e && (V(Ge), V(cr));
}
var W = Lt(0);
function vl(e) {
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
var si = [];
function Fs() {
  for (var e = 0; e < si.length; e++) si[e]._workInProgressVersionPrimary = null;
  si.length = 0;
}
var Kr = it.ReactCurrentDispatcher, oi = it.ReactCurrentBatchConfig, Wt = 0, Q = null, Z = null, q = null, yl = !1, Xn = !1, dr = 0, Md = 0;
function re() {
  throw Error(w(321));
}
function $s(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!$e(e[n], t[n])) return !1;
  return !0;
}
function Us(e, t, n, r, l, i) {
  if (Wt = i, Q = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Kr.current = e === null || e.memoizedState === null ? $d : Ud, e = n(r, l), Xn) {
    i = 0;
    do {
      if (Xn = !1, dr = 0, 25 <= i) throw Error(w(301));
      i += 1, q = Z = null, t.updateQueue = null, Kr.current = Vd, e = n(r, l);
    } while (Xn);
  }
  if (Kr.current = gl, t = Z !== null && Z.next !== null, Wt = 0, q = Z = Q = null, yl = !1, t) throw Error(w(300));
  return e;
}
function Vs() {
  var e = dr !== 0;
  return dr = 0, e;
}
function He() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return q === null ? Q.memoizedState = q = e : q = q.next = e, q;
}
function Le() {
  if (Z === null) {
    var e = Q.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = Z.next;
  var t = q === null ? Q.memoizedState : q.next;
  if (t !== null) q = t, Z = e;
  else {
    if (e === null) throw Error(w(310));
    Z = e, e = { memoizedState: Z.memoizedState, baseState: Z.baseState, baseQueue: Z.baseQueue, queue: Z.queue, next: null }, q === null ? Q.memoizedState = q = e : q = q.next = e;
  }
  return q;
}
function pr(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function ui(e) {
  var t = Le(), n = t.queue;
  if (n === null) throw Error(w(311));
  n.lastRenderedReducer = e;
  var r = Z, l = r.baseQueue, i = n.pending;
  if (i !== null) {
    if (l !== null) {
      var s = l.next;
      l.next = i.next, i.next = s;
    }
    r.baseQueue = l = i, n.pending = null;
  }
  if (l !== null) {
    i = l.next, r = r.baseState;
    var o = s = null, a = null, f = i;
    do {
      var y = f.lane;
      if ((Wt & y) === y) a !== null && (a = a.next = { lane: 0, action: f.action, hasEagerState: f.hasEagerState, eagerState: f.eagerState, next: null }), r = f.hasEagerState ? f.eagerState : e(r, f.action);
      else {
        var h = {
          lane: y,
          action: f.action,
          hasEagerState: f.hasEagerState,
          eagerState: f.eagerState,
          next: null
        };
        a === null ? (o = a = h, s = r) : a = a.next = h, Q.lanes |= y, Qt |= y;
      }
      f = f.next;
    } while (f !== null && f !== i);
    a === null ? s = r : a.next = o, $e(r, t.memoizedState) || (pe = !0), t.memoizedState = r, t.baseState = s, t.baseQueue = a, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    l = e;
    do
      i = l.lane, Q.lanes |= i, Qt |= i, l = l.next;
    while (l !== e);
  } else l === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function ai(e) {
  var t = Le(), n = t.queue;
  if (n === null) throw Error(w(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, l = n.pending, i = t.memoizedState;
  if (l !== null) {
    n.pending = null;
    var s = l = l.next;
    do
      i = e(i, s.action), s = s.next;
    while (s !== l);
    $e(i, t.memoizedState) || (pe = !0), t.memoizedState = i, t.baseQueue === null && (t.baseState = i), n.lastRenderedState = i;
  }
  return [i, r];
}
function Fa() {
}
function $a(e, t) {
  var n = Q, r = Le(), l = t(), i = !$e(r.memoizedState, l);
  if (i && (r.memoizedState = l, pe = !0), r = r.queue, Bs(Ba.bind(null, n, r, e), [e]), r.getSnapshot !== t || i || q !== null && q.memoizedState.tag & 1) {
    if (n.flags |= 2048, hr(9, Va.bind(null, n, r, l, t), void 0, null), b === null) throw Error(w(349));
    Wt & 30 || Ua(n, t, l);
  }
  return l;
}
function Ua(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Q.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Q.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function Va(e, t, n, r) {
  t.value = n, t.getSnapshot = r, Ha(t) && Wa(e);
}
function Ba(e, t, n) {
  return n(function() {
    Ha(t) && Wa(e);
  });
}
function Ha(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !$e(e, n);
  } catch {
    return !0;
  }
}
function Wa(e) {
  var t = rt(e, 1);
  t !== null && Fe(t, e, 1, -1);
}
function Yo(e) {
  var t = He();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: pr, lastRenderedState: e }, t.queue = e, e = e.dispatch = Fd.bind(null, Q, e), [t.memoizedState, e];
}
function hr(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = Q.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Q.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function Qa() {
  return Le().memoizedState;
}
function Yr(e, t, n, r) {
  var l = He();
  Q.flags |= e, l.memoizedState = hr(1 | t, n, void 0, r === void 0 ? null : r);
}
function Il(e, t, n, r) {
  var l = Le();
  r = r === void 0 ? null : r;
  var i = void 0;
  if (Z !== null) {
    var s = Z.memoizedState;
    if (i = s.destroy, r !== null && $s(r, s.deps)) {
      l.memoizedState = hr(t, n, i, r);
      return;
    }
  }
  Q.flags |= e, l.memoizedState = hr(1 | t, n, i, r);
}
function Xo(e, t) {
  return Yr(8390656, 8, e, t);
}
function Bs(e, t) {
  return Il(2048, 8, e, t);
}
function Ga(e, t) {
  return Il(4, 2, e, t);
}
function Ka(e, t) {
  return Il(4, 4, e, t);
}
function Ya(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function Xa(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Il(4, 4, Ya.bind(null, t, e), n);
}
function Hs() {
}
function Za(e, t) {
  var n = Le();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && $s(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function Ja(e, t) {
  var n = Le();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && $s(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function qa(e, t, n) {
  return Wt & 21 ? ($e(n, t) || (n = ra(), Q.lanes |= n, Qt |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, pe = !0), e.memoizedState = n);
}
function Od(e, t) {
  var n = O;
  O = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = oi.transition;
  oi.transition = {};
  try {
    e(!1), t();
  } finally {
    O = n, oi.transition = r;
  }
}
function ba() {
  return Le().memoizedState;
}
function Ad(e, t, n) {
  var r = jt(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, ec(e)) tc(t, n);
  else if (n = Ma(e, t, n, r), n !== null) {
    var l = ae();
    Fe(n, e, r, l), nc(n, t, r);
  }
}
function Fd(e, t, n) {
  var r = jt(e), l = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (ec(e)) tc(t, l);
  else {
    var i = e.alternate;
    if (e.lanes === 0 && (i === null || i.lanes === 0) && (i = t.lastRenderedReducer, i !== null)) try {
      var s = t.lastRenderedState, o = i(s, n);
      if (l.hasEagerState = !0, l.eagerState = o, $e(o, s)) {
        var a = t.interleaved;
        a === null ? (l.next = l, Ds(t)) : (l.next = a.next, a.next = l), t.interleaved = l;
        return;
      }
    } catch {
    } finally {
    }
    n = Ma(e, t, l, r), n !== null && (l = ae(), Fe(n, e, r, l), nc(n, t, r));
  }
}
function ec(e) {
  var t = e.alternate;
  return e === Q || t !== null && t === Q;
}
function tc(e, t) {
  Xn = yl = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function nc(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, ks(e, n);
  }
}
var gl = { readContext: ze, useCallback: re, useContext: re, useEffect: re, useImperativeHandle: re, useInsertionEffect: re, useLayoutEffect: re, useMemo: re, useReducer: re, useRef: re, useState: re, useDebugValue: re, useDeferredValue: re, useTransition: re, useMutableSource: re, useSyncExternalStore: re, useId: re, unstable_isNewReconciler: !1 }, $d = { readContext: ze, useCallback: function(e, t) {
  return He().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: ze, useEffect: Xo, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Yr(
    4194308,
    4,
    Ya.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return Yr(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return Yr(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = He();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = He();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = Ad.bind(null, Q, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = He();
  return e = { current: e }, t.memoizedState = e;
}, useState: Yo, useDebugValue: Hs, useDeferredValue: function(e) {
  return He().memoizedState = e;
}, useTransition: function() {
  var e = Yo(!1), t = e[0];
  return e = Od.bind(null, e[1]), He().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = Q, l = He();
  if (H) {
    if (n === void 0) throw Error(w(407));
    n = n();
  } else {
    if (n = t(), b === null) throw Error(w(349));
    Wt & 30 || Ua(r, t, n);
  }
  l.memoizedState = n;
  var i = { value: n, getSnapshot: t };
  return l.queue = i, Xo(Ba.bind(
    null,
    r,
    i,
    e
  ), [e]), r.flags |= 2048, hr(9, Va.bind(null, r, i, n, t), void 0, null), n;
}, useId: function() {
  var e = He(), t = b.identifierPrefix;
  if (H) {
    var n = be, r = qe;
    n = (r & ~(1 << 32 - Ae(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = dr++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = Md++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, Ud = {
  readContext: ze,
  useCallback: Za,
  useContext: ze,
  useEffect: Bs,
  useImperativeHandle: Xa,
  useInsertionEffect: Ga,
  useLayoutEffect: Ka,
  useMemo: Ja,
  useReducer: ui,
  useRef: Qa,
  useState: function() {
    return ui(pr);
  },
  useDebugValue: Hs,
  useDeferredValue: function(e) {
    var t = Le();
    return qa(t, Z.memoizedState, e);
  },
  useTransition: function() {
    var e = ui(pr)[0], t = Le().memoizedState;
    return [e, t];
  },
  useMutableSource: Fa,
  useSyncExternalStore: $a,
  useId: ba,
  unstable_isNewReconciler: !1
}, Vd = { readContext: ze, useCallback: Za, useContext: ze, useEffect: Bs, useImperativeHandle: Xa, useInsertionEffect: Ga, useLayoutEffect: Ka, useMemo: Ja, useReducer: ai, useRef: Qa, useState: function() {
  return ai(pr);
}, useDebugValue: Hs, useDeferredValue: function(e) {
  var t = Le();
  return Z === null ? t.memoizedState = e : qa(t, Z.memoizedState, e);
}, useTransition: function() {
  var e = ai(pr)[0], t = Le().memoizedState;
  return [e, t];
}, useMutableSource: Fa, useSyncExternalStore: $a, useId: ba, unstable_isNewReconciler: !1 };
function De(e, t) {
  if (e && e.defaultProps) {
    t = G({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function Wi(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : G({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var Dl = { isMounted: function(e) {
  return (e = e._reactInternals) ? Yt(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = ae(), l = jt(e), i = et(r, l);
  i.payload = t, n != null && (i.callback = n), t = Nt(e, i, l), t !== null && (Fe(t, e, l, r), Gr(t, e, l));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = ae(), l = jt(e), i = et(r, l);
  i.tag = 1, i.payload = t, n != null && (i.callback = n), t = Nt(e, i, l), t !== null && (Fe(t, e, l, r), Gr(t, e, l));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = ae(), r = jt(e), l = et(n, r);
  l.tag = 2, t != null && (l.callback = t), t = Nt(e, l, r), t !== null && (Fe(t, e, r, n), Gr(t, e, r));
} };
function Zo(e, t, n, r, l, i, s) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, i, s) : t.prototype && t.prototype.isPureReactComponent ? !sr(n, r) || !sr(l, i) : !0;
}
function rc(e, t, n) {
  var r = !1, l = Pt, i = t.contextType;
  return typeof i == "object" && i !== null ? i = ze(i) : (l = me(t) ? Bt : se.current, r = t.contextTypes, i = (r = r != null) ? wn(e, l) : Pt), t = new t(n, i), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = Dl, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = i), t;
}
function Jo(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Dl.enqueueReplaceState(t, t.state, null);
}
function Qi(e, t, n, r) {
  var l = e.stateNode;
  l.props = n, l.state = e.memoizedState, l.refs = {}, Ms(e);
  var i = t.contextType;
  typeof i == "object" && i !== null ? l.context = ze(i) : (i = me(t) ? Bt : se.current, l.context = wn(e, i)), l.state = e.memoizedState, i = t.getDerivedStateFromProps, typeof i == "function" && (Wi(e, t, i, n), l.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (t = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), t !== l.state && Dl.enqueueReplaceState(l, l.state, null), ml(e, n, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
}
function jn(e, t) {
  try {
    var n = "", r = t;
    do
      n += mf(r), r = r.return;
    while (r);
    var l = n;
  } catch (i) {
    l = `
Error generating stack: ` + i.message + `
` + i.stack;
  }
  return { value: e, source: t, stack: l, digest: null };
}
function ci(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function Gi(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var Bd = typeof WeakMap == "function" ? WeakMap : Map;
function lc(e, t, n) {
  n = et(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    kl || (kl = !0, ns = r), Gi(e, t);
  }, n;
}
function ic(e, t, n) {
  n = et(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var l = t.value;
    n.payload = function() {
      return r(l);
    }, n.callback = function() {
      Gi(e, t);
    };
  }
  var i = e.stateNode;
  return i !== null && typeof i.componentDidCatch == "function" && (n.callback = function() {
    Gi(e, t), typeof r != "function" && (Et === null ? Et = /* @__PURE__ */ new Set([this]) : Et.add(this));
    var s = t.stack;
    this.componentDidCatch(t.value, { componentStack: s !== null ? s : "" });
  }), n;
}
function qo(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new Bd();
    var l = /* @__PURE__ */ new Set();
    r.set(t, l);
  } else l = r.get(t), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(t, l));
  l.has(n) || (l.add(n), e = np.bind(null, e, t, n), t.then(e, e));
}
function bo(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function eu(e, t, n, r, l) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = l, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = et(-1, 1), t.tag = 2, Nt(n, t, 1))), n.lanes |= 1), e);
}
var Hd = it.ReactCurrentOwner, pe = !1;
function ue(e, t, n, r) {
  t.child = e === null ? Da(t, null, n, r) : Nn(t, e.child, n, r);
}
function tu(e, t, n, r, l) {
  n = n.render;
  var i = t.ref;
  return yn(t, l), r = Us(e, t, n, r, i, l), n = Vs(), e !== null && !pe ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, lt(e, t, l)) : (H && n && Ps(t), t.flags |= 1, ue(e, t, r, l), t.child);
}
function nu(e, t, n, r, l) {
  if (e === null) {
    var i = n.type;
    return typeof i == "function" && !Js(i) && i.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = i, sc(e, t, i, r, l)) : (e = qr(n.type, null, r, t, t.mode, l), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (i = e.child, !(e.lanes & l)) {
    var s = i.memoizedProps;
    if (n = n.compare, n = n !== null ? n : sr, n(s, r) && e.ref === t.ref) return lt(e, t, l);
  }
  return t.flags |= 1, e = Ct(i, r), e.ref = t.ref, e.return = t, t.child = e;
}
function sc(e, t, n, r, l) {
  if (e !== null) {
    var i = e.memoizedProps;
    if (sr(i, r) && e.ref === t.ref) if (pe = !1, t.pendingProps = r = i, (e.lanes & l) !== 0) e.flags & 131072 && (pe = !0);
    else return t.lanes = e.lanes, lt(e, t, l);
  }
  return Ki(e, t, n, r, l);
}
function oc(e, t, n) {
  var r = t.pendingProps, l = r.children, i = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, F(dn, ge), ge |= n;
  else {
    if (!(n & 1073741824)) return e = i !== null ? i.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, F(dn, ge), ge |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = i !== null ? i.baseLanes : n, F(dn, ge), ge |= r;
  }
  else i !== null ? (r = i.baseLanes | n, t.memoizedState = null) : r = n, F(dn, ge), ge |= r;
  return ue(e, t, l, n), t.child;
}
function uc(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function Ki(e, t, n, r, l) {
  var i = me(n) ? Bt : se.current;
  return i = wn(t, i), yn(t, l), n = Us(e, t, n, r, i, l), r = Vs(), e !== null && !pe ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~l, lt(e, t, l)) : (H && r && Ps(t), t.flags |= 1, ue(e, t, n, l), t.child);
}
function ru(e, t, n, r, l) {
  if (me(n)) {
    var i = !0;
    cl(t);
  } else i = !1;
  if (yn(t, l), t.stateNode === null) Xr(e, t), rc(t, n, r), Qi(t, n, r, l), r = !0;
  else if (e === null) {
    var s = t.stateNode, o = t.memoizedProps;
    s.props = o;
    var a = s.context, f = n.contextType;
    typeof f == "object" && f !== null ? f = ze(f) : (f = me(n) ? Bt : se.current, f = wn(t, f));
    var y = n.getDerivedStateFromProps, h = typeof y == "function" || typeof s.getSnapshotBeforeUpdate == "function";
    h || typeof s.UNSAFE_componentWillReceiveProps != "function" && typeof s.componentWillReceiveProps != "function" || (o !== r || a !== f) && Jo(t, s, r, f), ht = !1;
    var m = t.memoizedState;
    s.state = m, ml(t, r, s, l), a = t.memoizedState, o !== r || m !== a || he.current || ht ? (typeof y == "function" && (Wi(t, n, y, r), a = t.memoizedState), (o = ht || Zo(t, n, o, r, m, a, f)) ? (h || typeof s.UNSAFE_componentWillMount != "function" && typeof s.componentWillMount != "function" || (typeof s.componentWillMount == "function" && s.componentWillMount(), typeof s.UNSAFE_componentWillMount == "function" && s.UNSAFE_componentWillMount()), typeof s.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof s.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = a), s.props = r, s.state = a, s.context = f, r = o) : (typeof s.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    s = t.stateNode, Oa(e, t), o = t.memoizedProps, f = t.type === t.elementType ? o : De(t.type, o), s.props = f, h = t.pendingProps, m = s.context, a = n.contextType, typeof a == "object" && a !== null ? a = ze(a) : (a = me(n) ? Bt : se.current, a = wn(t, a));
    var k = n.getDerivedStateFromProps;
    (y = typeof k == "function" || typeof s.getSnapshotBeforeUpdate == "function") || typeof s.UNSAFE_componentWillReceiveProps != "function" && typeof s.componentWillReceiveProps != "function" || (o !== h || m !== a) && Jo(t, s, r, a), ht = !1, m = t.memoizedState, s.state = m, ml(t, r, s, l);
    var v = t.memoizedState;
    o !== h || m !== v || he.current || ht ? (typeof k == "function" && (Wi(t, n, k, r), v = t.memoizedState), (f = ht || Zo(t, n, f, r, m, v, a) || !1) ? (y || typeof s.UNSAFE_componentWillUpdate != "function" && typeof s.componentWillUpdate != "function" || (typeof s.componentWillUpdate == "function" && s.componentWillUpdate(r, v, a), typeof s.UNSAFE_componentWillUpdate == "function" && s.UNSAFE_componentWillUpdate(r, v, a)), typeof s.componentDidUpdate == "function" && (t.flags |= 4), typeof s.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof s.componentDidUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 4), typeof s.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = v), s.props = r, s.state = v, s.context = a, r = f) : (typeof s.componentDidUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 4), typeof s.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && m === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return Yi(e, t, n, r, i, l);
}
function Yi(e, t, n, r, l, i) {
  uc(e, t);
  var s = (t.flags & 128) !== 0;
  if (!r && !s) return l && Bo(t, n, !1), lt(e, t, i);
  r = t.stateNode, Hd.current = t;
  var o = s && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && s ? (t.child = Nn(t, e.child, null, i), t.child = Nn(t, null, o, i)) : ue(e, t, o, i), t.memoizedState = r.state, l && Bo(t, n, !0), t.child;
}
function ac(e) {
  var t = e.stateNode;
  t.pendingContext ? Vo(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Vo(e, t.context, !1), Os(e, t.containerInfo);
}
function lu(e, t, n, r, l) {
  return Sn(), Ls(l), t.flags |= 256, ue(e, t, n, r), t.child;
}
var Xi = { dehydrated: null, treeContext: null, retryLane: 0 };
function Zi(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function cc(e, t, n) {
  var r = t.pendingProps, l = W.current, i = !1, s = (t.flags & 128) !== 0, o;
  if ((o = s) || (o = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), o ? (i = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), F(W, l & 1), e === null)
    return Bi(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (s = r.children, e = r.fallback, i ? (r = t.mode, i = t.child, s = { mode: "hidden", children: s }, !(r & 1) && i !== null ? (i.childLanes = 0, i.pendingProps = s) : i = Al(s, r, 0, null), e = Vt(e, r, n, null), i.return = t, e.return = t, i.sibling = e, t.child = i, t.child.memoizedState = Zi(n), t.memoizedState = Xi, e) : Ws(t, s));
  if (l = e.memoizedState, l !== null && (o = l.dehydrated, o !== null)) return Wd(e, t, s, r, o, l, n);
  if (i) {
    i = r.fallback, s = t.mode, l = e.child, o = l.sibling;
    var a = { mode: "hidden", children: r.children };
    return !(s & 1) && t.child !== l ? (r = t.child, r.childLanes = 0, r.pendingProps = a, t.deletions = null) : (r = Ct(l, a), r.subtreeFlags = l.subtreeFlags & 14680064), o !== null ? i = Ct(o, i) : (i = Vt(i, s, n, null), i.flags |= 2), i.return = t, r.return = t, r.sibling = i, t.child = r, r = i, i = t.child, s = e.child.memoizedState, s = s === null ? Zi(n) : { baseLanes: s.baseLanes | n, cachePool: null, transitions: s.transitions }, i.memoizedState = s, i.childLanes = e.childLanes & ~n, t.memoizedState = Xi, r;
  }
  return i = e.child, e = i.sibling, r = Ct(i, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function Ws(e, t) {
  return t = Al({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function Mr(e, t, n, r) {
  return r !== null && Ls(r), Nn(t, e.child, null, n), e = Ws(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function Wd(e, t, n, r, l, i, s) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = ci(Error(w(422))), Mr(e, t, s, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (i = r.fallback, l = t.mode, r = Al({ mode: "visible", children: r.children }, l, 0, null), i = Vt(i, l, s, null), i.flags |= 2, r.return = t, i.return = t, r.sibling = i, t.child = r, t.mode & 1 && Nn(t, e.child, null, s), t.child.memoizedState = Zi(s), t.memoizedState = Xi, i);
  if (!(t.mode & 1)) return Mr(e, t, s, null);
  if (l.data === "$!") {
    if (r = l.nextSibling && l.nextSibling.dataset, r) var o = r.dgst;
    return r = o, i = Error(w(419)), r = ci(i, r, void 0), Mr(e, t, s, r);
  }
  if (o = (s & e.childLanes) !== 0, pe || o) {
    if (r = b, r !== null) {
      switch (s & -s) {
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
      l = l & (r.suspendedLanes | s) ? 0 : l, l !== 0 && l !== i.retryLane && (i.retryLane = l, rt(e, l), Fe(r, e, l, -1));
    }
    return Zs(), r = ci(Error(w(421))), Mr(e, t, s, r);
  }
  return l.data === "$?" ? (t.flags |= 128, t.child = e.child, t = rp.bind(null, e), l._reactRetry = t, null) : (e = i.treeContext, xe = St(l.nextSibling), ke = t, H = !0, Oe = null, e !== null && (je[Ce++] = qe, je[Ce++] = be, je[Ce++] = Ht, qe = e.id, be = e.overflow, Ht = t), t = Ws(t, r.children), t.flags |= 4096, t);
}
function iu(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), Hi(e.return, t, n);
}
function fi(e, t, n, r, l) {
  var i = e.memoizedState;
  i === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: l } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = r, i.tail = n, i.tailMode = l);
}
function fc(e, t, n) {
  var r = t.pendingProps, l = r.revealOrder, i = r.tail;
  if (ue(e, t, r.children, n), r = W.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && iu(e, n, t);
      else if (e.tag === 19) iu(e, n, t);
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
  if (F(W, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (l) {
    case "forwards":
      for (n = t.child, l = null; n !== null; ) e = n.alternate, e !== null && vl(e) === null && (l = n), n = n.sibling;
      n = l, n === null ? (l = t.child, t.child = null) : (l = n.sibling, n.sibling = null), fi(t, !1, l, n, i);
      break;
    case "backwards":
      for (n = null, l = t.child, t.child = null; l !== null; ) {
        if (e = l.alternate, e !== null && vl(e) === null) {
          t.child = l;
          break;
        }
        e = l.sibling, l.sibling = n, n = l, l = e;
      }
      fi(t, !0, n, null, i);
      break;
    case "together":
      fi(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Xr(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function lt(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), Qt |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(w(153));
  if (t.child !== null) {
    for (e = t.child, n = Ct(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = Ct(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function Qd(e, t, n) {
  switch (t.tag) {
    case 3:
      ac(t), Sn();
      break;
    case 5:
      Aa(t);
      break;
    case 1:
      me(t.type) && cl(t);
      break;
    case 4:
      Os(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, l = t.memoizedProps.value;
      F(pl, r._currentValue), r._currentValue = l;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (F(W, W.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? cc(e, t, n) : (F(W, W.current & 1), e = lt(e, t, n), e !== null ? e.sibling : null);
      F(W, W.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return fc(e, t, n);
        t.flags |= 128;
      }
      if (l = t.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), F(W, W.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, oc(e, t, n);
  }
  return lt(e, t, n);
}
var dc, Ji, pc, hc;
dc = function(e, t) {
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
Ji = function() {
};
pc = function(e, t, n, r) {
  var l = e.memoizedProps;
  if (l !== r) {
    e = t.stateNode, $t(Ge.current);
    var i = null;
    switch (n) {
      case "input":
        l = xi(e, l), r = xi(e, r), i = [];
        break;
      case "select":
        l = G({}, l, { value: void 0 }), r = G({}, r, { value: void 0 }), i = [];
        break;
      case "textarea":
        l = Si(e, l), r = Si(e, r), i = [];
        break;
      default:
        typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = ul);
    }
    Ei(n, r);
    var s;
    n = null;
    for (f in l) if (!r.hasOwnProperty(f) && l.hasOwnProperty(f) && l[f] != null) if (f === "style") {
      var o = l[f];
      for (s in o) o.hasOwnProperty(s) && (n || (n = {}), n[s] = "");
    } else f !== "dangerouslySetInnerHTML" && f !== "children" && f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && f !== "autoFocus" && (bn.hasOwnProperty(f) ? i || (i = []) : (i = i || []).push(f, null));
    for (f in r) {
      var a = r[f];
      if (o = l != null ? l[f] : void 0, r.hasOwnProperty(f) && a !== o && (a != null || o != null)) if (f === "style") if (o) {
        for (s in o) !o.hasOwnProperty(s) || a && a.hasOwnProperty(s) || (n || (n = {}), n[s] = "");
        for (s in a) a.hasOwnProperty(s) && o[s] !== a[s] && (n || (n = {}), n[s] = a[s]);
      } else n || (i || (i = []), i.push(
        f,
        n
      )), n = a;
      else f === "dangerouslySetInnerHTML" ? (a = a ? a.__html : void 0, o = o ? o.__html : void 0, a != null && o !== a && (i = i || []).push(f, a)) : f === "children" ? typeof a != "string" && typeof a != "number" || (i = i || []).push(f, "" + a) : f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && (bn.hasOwnProperty(f) ? (a != null && f === "onScroll" && U("scroll", e), i || o === a || (i = [])) : (i = i || []).push(f, a));
    }
    n && (i = i || []).push("style", n);
    var f = i;
    (t.updateQueue = f) && (t.flags |= 4);
  }
};
hc = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function Fn(e, t) {
  if (!H) switch (e.tailMode) {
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
function le(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
  else for (l = e.child; l !== null; ) n |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function Gd(e, t, n) {
  var r = t.pendingProps;
  switch (zs(t), t.tag) {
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
      return le(t), null;
    case 1:
      return me(t.type) && al(), le(t), null;
    case 3:
      return r = t.stateNode, En(), V(he), V(se), Fs(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (Ir(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, Oe !== null && (is(Oe), Oe = null))), Ji(e, t), le(t), null;
    case 5:
      As(t);
      var l = $t(fr.current);
      if (n = t.type, e !== null && t.stateNode != null) pc(e, t, n, r, l), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(w(166));
          return le(t), null;
        }
        if (e = $t(Ge.current), Ir(t)) {
          r = t.stateNode, n = t.type;
          var i = t.memoizedProps;
          switch (r[We] = t, r[ar] = i, e = (t.mode & 1) !== 0, n) {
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
              for (l = 0; l < Hn.length; l++) U(Hn[l], r);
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
              ho(r, i), U("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!i.multiple }, U("invalid", r);
              break;
            case "textarea":
              vo(r, i), U("invalid", r);
          }
          Ei(n, i), l = null;
          for (var s in i) if (i.hasOwnProperty(s)) {
            var o = i[s];
            s === "children" ? typeof o == "string" ? r.textContent !== o && (i.suppressHydrationWarning !== !0 && Rr(r.textContent, o, e), l = ["children", o]) : typeof o == "number" && r.textContent !== "" + o && (i.suppressHydrationWarning !== !0 && Rr(
              r.textContent,
              o,
              e
            ), l = ["children", "" + o]) : bn.hasOwnProperty(s) && o != null && s === "onScroll" && U("scroll", r);
          }
          switch (n) {
            case "input":
              Er(r), mo(r, i, !0);
              break;
            case "textarea":
              Er(r), yo(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof i.onClick == "function" && (r.onclick = ul);
          }
          r = l, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          s = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Bu(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = s.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = s.createElement(n, { is: r.is }) : (e = s.createElement(n), n === "select" && (s = e, r.multiple ? s.multiple = !0 : r.size && (s.size = r.size))) : e = s.createElementNS(e, n), e[We] = t, e[ar] = r, dc(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (s = ji(n, r), n) {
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
                for (l = 0; l < Hn.length; l++) U(Hn[l], e);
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
                ho(e, r), l = xi(e, r), U("invalid", e);
                break;
              case "option":
                l = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, l = G({}, r, { value: void 0 }), U("invalid", e);
                break;
              case "textarea":
                vo(e, r), l = Si(e, r), U("invalid", e);
                break;
              default:
                l = r;
            }
            Ei(n, l), o = l;
            for (i in o) if (o.hasOwnProperty(i)) {
              var a = o[i];
              i === "style" ? Qu(e, a) : i === "dangerouslySetInnerHTML" ? (a = a ? a.__html : void 0, a != null && Hu(e, a)) : i === "children" ? typeof a == "string" ? (n !== "textarea" || a !== "") && er(e, a) : typeof a == "number" && er(e, "" + a) : i !== "suppressContentEditableWarning" && i !== "suppressHydrationWarning" && i !== "autoFocus" && (bn.hasOwnProperty(i) ? a != null && i === "onScroll" && U("scroll", e) : a != null && hs(e, i, a, s));
            }
            switch (n) {
              case "input":
                Er(e), mo(e, r, !1);
                break;
              case "textarea":
                Er(e), yo(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + _t(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, i = r.value, i != null ? pn(e, !!r.multiple, i, !1) : r.defaultValue != null && pn(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof l.onClick == "function" && (e.onclick = ul);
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
      return le(t), null;
    case 6:
      if (e && t.stateNode != null) hc(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(w(166));
        if (n = $t(fr.current), $t(Ge.current), Ir(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[We] = t, (i = r.nodeValue !== n) && (e = ke, e !== null)) switch (e.tag) {
            case 3:
              Rr(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && Rr(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          i && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[We] = t, t.stateNode = r;
      }
      return le(t), null;
    case 13:
      if (V(W), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (H && xe !== null && t.mode & 1 && !(t.flags & 128)) Ra(), Sn(), t.flags |= 98560, i = !1;
        else if (i = Ir(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!i) throw Error(w(318));
            if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(w(317));
            i[We] = t;
          } else Sn(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          le(t), i = !1;
        } else Oe !== null && (is(Oe), Oe = null), i = !0;
        if (!i) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || W.current & 1 ? J === 0 && (J = 3) : Zs())), t.updateQueue !== null && (t.flags |= 4), le(t), null);
    case 4:
      return En(), Ji(e, t), e === null && or(t.stateNode.containerInfo), le(t), null;
    case 10:
      return Is(t.type._context), le(t), null;
    case 17:
      return me(t.type) && al(), le(t), null;
    case 19:
      if (V(W), i = t.memoizedState, i === null) return le(t), null;
      if (r = (t.flags & 128) !== 0, s = i.rendering, s === null) if (r) Fn(i, !1);
      else {
        if (J !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (s = vl(e), s !== null) {
            for (t.flags |= 128, Fn(i, !1), r = s.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) i = n, e = r, i.flags &= 14680066, s = i.alternate, s === null ? (i.childLanes = 0, i.lanes = e, i.child = null, i.subtreeFlags = 0, i.memoizedProps = null, i.memoizedState = null, i.updateQueue = null, i.dependencies = null, i.stateNode = null) : (i.childLanes = s.childLanes, i.lanes = s.lanes, i.child = s.child, i.subtreeFlags = 0, i.deletions = null, i.memoizedProps = s.memoizedProps, i.memoizedState = s.memoizedState, i.updateQueue = s.updateQueue, i.type = s.type, e = s.dependencies, i.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return F(W, W.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        i.tail !== null && Y() > Cn && (t.flags |= 128, r = !0, Fn(i, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = vl(s), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), Fn(i, !0), i.tail === null && i.tailMode === "hidden" && !s.alternate && !H) return le(t), null;
        } else 2 * Y() - i.renderingStartTime > Cn && n !== 1073741824 && (t.flags |= 128, r = !0, Fn(i, !1), t.lanes = 4194304);
        i.isBackwards ? (s.sibling = t.child, t.child = s) : (n = i.last, n !== null ? n.sibling = s : t.child = s, i.last = s);
      }
      return i.tail !== null ? (t = i.tail, i.rendering = t, i.tail = t.sibling, i.renderingStartTime = Y(), t.sibling = null, n = W.current, F(W, r ? n & 1 | 2 : n & 1), t) : (le(t), null);
    case 22:
    case 23:
      return Xs(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? ge & 1073741824 && (le(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : le(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(w(156, t.tag));
}
function Kd(e, t) {
  switch (zs(t), t.tag) {
    case 1:
      return me(t.type) && al(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return En(), V(he), V(se), Fs(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return As(t), null;
    case 13:
      if (V(W), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(w(340));
        Sn();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return V(W), null;
    case 4:
      return En(), null;
    case 10:
      return Is(t.type._context), null;
    case 22:
    case 23:
      return Xs(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var Or = !1, ie = !1, Yd = typeof WeakSet == "function" ? WeakSet : Set, E = null;
function fn(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    K(e, t, r);
  }
  else n.current = null;
}
function qi(e, t, n) {
  try {
    n();
  } catch (r) {
    K(e, t, r);
  }
}
var su = !1;
function Xd(e, t) {
  if (Mi = il, e = xa(), _s(e)) {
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
        var s = 0, o = -1, a = -1, f = 0, y = 0, h = e, m = null;
        t: for (; ; ) {
          for (var k; h !== n || l !== 0 && h.nodeType !== 3 || (o = s + l), h !== i || r !== 0 && h.nodeType !== 3 || (a = s + r), h.nodeType === 3 && (s += h.nodeValue.length), (k = h.firstChild) !== null; )
            m = h, h = k;
          for (; ; ) {
            if (h === e) break t;
            if (m === n && ++f === l && (o = s), m === i && ++y === r && (a = s), (k = h.nextSibling) !== null) break;
            h = m, m = h.parentNode;
          }
          h = k;
        }
        n = o === -1 || a === -1 ? null : { start: o, end: a };
      } else n = null;
    }
    n = n || { start: 0, end: 0 };
  } else n = null;
  for (Oi = { focusedElem: e, selectionRange: n }, il = !1, E = t; E !== null; ) if (t = E, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, E = e;
  else for (; E !== null; ) {
    t = E;
    try {
      var v = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (v !== null) {
            var g = v.memoizedProps, z = v.memoizedState, d = t.stateNode, c = d.getSnapshotBeforeUpdate(t.elementType === t.type ? g : De(t.type, g), z);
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
          throw Error(w(163));
      }
    } catch (x) {
      K(t, t.return, x);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, E = e;
      break;
    }
    E = t.return;
  }
  return v = su, su = !1, v;
}
function Zn(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var l = r = r.next;
    do {
      if ((l.tag & e) === e) {
        var i = l.destroy;
        l.destroy = void 0, i !== void 0 && qi(t, n, i);
      }
      l = l.next;
    } while (l !== r);
  }
}
function Ml(e, t) {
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
function bi(e) {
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
function mc(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, mc(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[We], delete t[ar], delete t[$i], delete t[Td], delete t[Rd])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function vc(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function ou(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || vc(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function es(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = ul));
  else if (r !== 4 && (e = e.child, e !== null)) for (es(e, t, n), e = e.sibling; e !== null; ) es(e, t, n), e = e.sibling;
}
function ts(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (ts(e, t, n), e = e.sibling; e !== null; ) ts(e, t, n), e = e.sibling;
}
var ee = null, Me = !1;
function dt(e, t, n) {
  for (n = n.child; n !== null; ) yc(e, t, n), n = n.sibling;
}
function yc(e, t, n) {
  if (Qe && typeof Qe.onCommitFiberUnmount == "function") try {
    Qe.onCommitFiberUnmount(_l, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      ie || fn(n, t);
    case 6:
      var r = ee, l = Me;
      ee = null, dt(e, t, n), ee = r, Me = l, ee !== null && (Me ? (e = ee, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : ee.removeChild(n.stateNode));
      break;
    case 18:
      ee !== null && (Me ? (e = ee, n = n.stateNode, e.nodeType === 8 ? li(e.parentNode, n) : e.nodeType === 1 && li(e, n), lr(e)) : li(ee, n.stateNode));
      break;
    case 4:
      r = ee, l = Me, ee = n.stateNode.containerInfo, Me = !0, dt(e, t, n), ee = r, Me = l;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!ie && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        l = r = r.next;
        do {
          var i = l, s = i.destroy;
          i = i.tag, s !== void 0 && (i & 2 || i & 4) && qi(n, t, s), l = l.next;
        } while (l !== r);
      }
      dt(e, t, n);
      break;
    case 1:
      if (!ie && (fn(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (o) {
        K(n, t, o);
      }
      dt(e, t, n);
      break;
    case 21:
      dt(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (ie = (r = ie) || n.memoizedState !== null, dt(e, t, n), ie = r) : dt(e, t, n);
      break;
    default:
      dt(e, t, n);
  }
}
function uu(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new Yd()), t.forEach(function(r) {
      var l = lp.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(l, l));
    });
  }
}
function Ie(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var l = n[r];
    try {
      var i = e, s = t, o = s;
      e: for (; o !== null; ) {
        switch (o.tag) {
          case 5:
            ee = o.stateNode, Me = !1;
            break e;
          case 3:
            ee = o.stateNode.containerInfo, Me = !0;
            break e;
          case 4:
            ee = o.stateNode.containerInfo, Me = !0;
            break e;
        }
        o = o.return;
      }
      if (ee === null) throw Error(w(160));
      yc(i, s, l), ee = null, Me = !1;
      var a = l.alternate;
      a !== null && (a.return = null), l.return = null;
    } catch (f) {
      K(l, t, f);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) gc(t, e), t = t.sibling;
}
function gc(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (Ie(t, e), Be(e), r & 4) {
        try {
          Zn(3, e, e.return), Ml(3, e);
        } catch (g) {
          K(e, e.return, g);
        }
        try {
          Zn(5, e, e.return);
        } catch (g) {
          K(e, e.return, g);
        }
      }
      break;
    case 1:
      Ie(t, e), Be(e), r & 512 && n !== null && fn(n, n.return);
      break;
    case 5:
      if (Ie(t, e), Be(e), r & 512 && n !== null && fn(n, n.return), e.flags & 32) {
        var l = e.stateNode;
        try {
          er(l, "");
        } catch (g) {
          K(e, e.return, g);
        }
      }
      if (r & 4 && (l = e.stateNode, l != null)) {
        var i = e.memoizedProps, s = n !== null ? n.memoizedProps : i, o = e.type, a = e.updateQueue;
        if (e.updateQueue = null, a !== null) try {
          o === "input" && i.type === "radio" && i.name != null && Uu(l, i), ji(o, s);
          var f = ji(o, i);
          for (s = 0; s < a.length; s += 2) {
            var y = a[s], h = a[s + 1];
            y === "style" ? Qu(l, h) : y === "dangerouslySetInnerHTML" ? Hu(l, h) : y === "children" ? er(l, h) : hs(l, y, h, f);
          }
          switch (o) {
            case "input":
              ki(l, i);
              break;
            case "textarea":
              Vu(l, i);
              break;
            case "select":
              var m = l._wrapperState.wasMultiple;
              l._wrapperState.wasMultiple = !!i.multiple;
              var k = i.value;
              k != null ? pn(l, !!i.multiple, k, !1) : m !== !!i.multiple && (i.defaultValue != null ? pn(
                l,
                !!i.multiple,
                i.defaultValue,
                !0
              ) : pn(l, !!i.multiple, i.multiple ? [] : "", !1));
          }
          l[ar] = i;
        } catch (g) {
          K(e, e.return, g);
        }
      }
      break;
    case 6:
      if (Ie(t, e), Be(e), r & 4) {
        if (e.stateNode === null) throw Error(w(162));
        l = e.stateNode, i = e.memoizedProps;
        try {
          l.nodeValue = i;
        } catch (g) {
          K(e, e.return, g);
        }
      }
      break;
    case 3:
      if (Ie(t, e), Be(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        lr(t.containerInfo);
      } catch (g) {
        K(e, e.return, g);
      }
      break;
    case 4:
      Ie(t, e), Be(e);
      break;
    case 13:
      Ie(t, e), Be(e), l = e.child, l.flags & 8192 && (i = l.memoizedState !== null, l.stateNode.isHidden = i, !i || l.alternate !== null && l.alternate.memoizedState !== null || (Ks = Y())), r & 4 && uu(e);
      break;
    case 22:
      if (y = n !== null && n.memoizedState !== null, e.mode & 1 ? (ie = (f = ie) || y, Ie(t, e), ie = f) : Ie(t, e), Be(e), r & 8192) {
        if (f = e.memoizedState !== null, (e.stateNode.isHidden = f) && !y && e.mode & 1) for (E = e, y = e.child; y !== null; ) {
          for (h = E = y; E !== null; ) {
            switch (m = E, k = m.child, m.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                Zn(4, m, m.return);
                break;
              case 1:
                fn(m, m.return);
                var v = m.stateNode;
                if (typeof v.componentWillUnmount == "function") {
                  r = m, n = m.return;
                  try {
                    t = r, v.props = t.memoizedProps, v.state = t.memoizedState, v.componentWillUnmount();
                  } catch (g) {
                    K(r, n, g);
                  }
                }
                break;
              case 5:
                fn(m, m.return);
                break;
              case 22:
                if (m.memoizedState !== null) {
                  cu(h);
                  continue;
                }
            }
            k !== null ? (k.return = m, E = k) : cu(h);
          }
          y = y.sibling;
        }
        e: for (y = null, h = e; ; ) {
          if (h.tag === 5) {
            if (y === null) {
              y = h;
              try {
                l = h.stateNode, f ? (i = l.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none") : (o = h.stateNode, a = h.memoizedProps.style, s = a != null && a.hasOwnProperty("display") ? a.display : null, o.style.display = Wu("display", s));
              } catch (g) {
                K(e, e.return, g);
              }
            }
          } else if (h.tag === 6) {
            if (y === null) try {
              h.stateNode.nodeValue = f ? "" : h.memoizedProps;
            } catch (g) {
              K(e, e.return, g);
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
      Ie(t, e), Be(e), r & 4 && uu(e);
      break;
    case 21:
      break;
    default:
      Ie(
        t,
        e
      ), Be(e);
  }
}
function Be(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (vc(n)) {
            var r = n;
            break e;
          }
          n = n.return;
        }
        throw Error(w(160));
      }
      switch (r.tag) {
        case 5:
          var l = r.stateNode;
          r.flags & 32 && (er(l, ""), r.flags &= -33);
          var i = ou(e);
          ts(e, i, l);
          break;
        case 3:
        case 4:
          var s = r.stateNode.containerInfo, o = ou(e);
          es(e, o, s);
          break;
        default:
          throw Error(w(161));
      }
    } catch (a) {
      K(e, e.return, a);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function Zd(e, t, n) {
  E = e, xc(e);
}
function xc(e, t, n) {
  for (var r = (e.mode & 1) !== 0; E !== null; ) {
    var l = E, i = l.child;
    if (l.tag === 22 && r) {
      var s = l.memoizedState !== null || Or;
      if (!s) {
        var o = l.alternate, a = o !== null && o.memoizedState !== null || ie;
        o = Or;
        var f = ie;
        if (Or = s, (ie = a) && !f) for (E = l; E !== null; ) s = E, a = s.child, s.tag === 22 && s.memoizedState !== null ? fu(l) : a !== null ? (a.return = s, E = a) : fu(l);
        for (; i !== null; ) E = i, xc(i), i = i.sibling;
        E = l, Or = o, ie = f;
      }
      au(e);
    } else l.subtreeFlags & 8772 && i !== null ? (i.return = l, E = i) : au(e);
  }
}
function au(e) {
  for (; E !== null; ) {
    var t = E;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            ie || Ml(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !ie) if (n === null) r.componentDidMount();
            else {
              var l = t.elementType === t.type ? n.memoizedProps : De(t.type, n.memoizedProps);
              r.componentDidUpdate(l, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var i = t.updateQueue;
            i !== null && Ko(t, i, r);
            break;
          case 3:
            var s = t.updateQueue;
            if (s !== null) {
              if (n = null, t.child !== null) switch (t.child.tag) {
                case 5:
                  n = t.child.stateNode;
                  break;
                case 1:
                  n = t.child.stateNode;
              }
              Ko(t, s, n);
            }
            break;
          case 5:
            var o = t.stateNode;
            if (n === null && t.flags & 4) {
              n = o;
              var a = t.memoizedProps;
              switch (t.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  a.autoFocus && n.focus();
                  break;
                case "img":
                  a.src && (n.src = a.src);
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
                  h !== null && lr(h);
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
            throw Error(w(163));
        }
        ie || t.flags & 512 && bi(t);
      } catch (m) {
        K(t, t.return, m);
      }
    }
    if (t === e) {
      E = null;
      break;
    }
    if (n = t.sibling, n !== null) {
      n.return = t.return, E = n;
      break;
    }
    E = t.return;
  }
}
function cu(e) {
  for (; E !== null; ) {
    var t = E;
    if (t === e) {
      E = null;
      break;
    }
    var n = t.sibling;
    if (n !== null) {
      n.return = t.return, E = n;
      break;
    }
    E = t.return;
  }
}
function fu(e) {
  for (; E !== null; ) {
    var t = E;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            Ml(4, t);
          } catch (a) {
            K(t, n, a);
          }
          break;
        case 1:
          var r = t.stateNode;
          if (typeof r.componentDidMount == "function") {
            var l = t.return;
            try {
              r.componentDidMount();
            } catch (a) {
              K(t, l, a);
            }
          }
          var i = t.return;
          try {
            bi(t);
          } catch (a) {
            K(t, i, a);
          }
          break;
        case 5:
          var s = t.return;
          try {
            bi(t);
          } catch (a) {
            K(t, s, a);
          }
      }
    } catch (a) {
      K(t, t.return, a);
    }
    if (t === e) {
      E = null;
      break;
    }
    var o = t.sibling;
    if (o !== null) {
      o.return = t.return, E = o;
      break;
    }
    E = t.return;
  }
}
var Jd = Math.ceil, xl = it.ReactCurrentDispatcher, Qs = it.ReactCurrentOwner, Pe = it.ReactCurrentBatchConfig, M = 0, b = null, X = null, te = 0, ge = 0, dn = Lt(0), J = 0, mr = null, Qt = 0, Ol = 0, Gs = 0, Jn = null, de = null, Ks = 0, Cn = 1 / 0, Ze = null, kl = !1, ns = null, Et = null, Ar = !1, gt = null, wl = 0, qn = 0, rs = null, Zr = -1, Jr = 0;
function ae() {
  return M & 6 ? Y() : Zr !== -1 ? Zr : Zr = Y();
}
function jt(e) {
  return e.mode & 1 ? M & 2 && te !== 0 ? te & -te : Dd.transition !== null ? (Jr === 0 && (Jr = ra()), Jr) : (e = O, e !== 0 || (e = window.event, e = e === void 0 ? 16 : ca(e.type)), e) : 1;
}
function Fe(e, t, n, r) {
  if (50 < qn) throw qn = 0, rs = null, Error(w(185));
  yr(e, n, r), (!(M & 2) || e !== b) && (e === b && (!(M & 2) && (Ol |= n), J === 4 && vt(e, te)), ve(e, r), n === 1 && M === 0 && !(t.mode & 1) && (Cn = Y() + 500, Rl && Tt()));
}
function ve(e, t) {
  var n = e.callbackNode;
  Df(e, t);
  var r = ll(e, e === b ? te : 0);
  if (r === 0) n !== null && ko(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && ko(n), t === 1) e.tag === 0 ? Id(du.bind(null, e)) : za(du.bind(null, e)), zd(function() {
      !(M & 6) && Tt();
    }), n = null;
    else {
      switch (la(r)) {
        case 1:
          n = xs;
          break;
        case 4:
          n = ta;
          break;
        case 16:
          n = rl;
          break;
        case 536870912:
          n = na;
          break;
        default:
          n = rl;
      }
      n = _c(n, kc.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function kc(e, t) {
  if (Zr = -1, Jr = 0, M & 6) throw Error(w(327));
  var n = e.callbackNode;
  if (gn() && e.callbackNode !== n) return null;
  var r = ll(e, e === b ? te : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = Sl(e, r);
  else {
    t = r;
    var l = M;
    M |= 2;
    var i = Sc();
    (b !== e || te !== t) && (Ze = null, Cn = Y() + 500, Ut(e, t));
    do
      try {
        ep();
        break;
      } catch (o) {
        wc(e, o);
      }
    while (!0);
    Rs(), xl.current = i, M = l, X !== null ? t = 0 : (b = null, te = 0, t = J);
  }
  if (t !== 0) {
    if (t === 2 && (l = Li(e), l !== 0 && (r = l, t = ls(e, l))), t === 1) throw n = mr, Ut(e, 0), vt(e, r), ve(e, Y()), n;
    if (t === 6) vt(e, r);
    else {
      if (l = e.current.alternate, !(r & 30) && !qd(l) && (t = Sl(e, r), t === 2 && (i = Li(e), i !== 0 && (r = i, t = ls(e, i))), t === 1)) throw n = mr, Ut(e, 0), vt(e, r), ve(e, Y()), n;
      switch (e.finishedWork = l, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(w(345));
        case 2:
          Ot(e, de, Ze);
          break;
        case 3:
          if (vt(e, r), (r & 130023424) === r && (t = Ks + 500 - Y(), 10 < t)) {
            if (ll(e, 0) !== 0) break;
            if (l = e.suspendedLanes, (l & r) !== r) {
              ae(), e.pingedLanes |= e.suspendedLanes & l;
              break;
            }
            e.timeoutHandle = Fi(Ot.bind(null, e, de, Ze), t);
            break;
          }
          Ot(e, de, Ze);
          break;
        case 4:
          if (vt(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, l = -1; 0 < r; ) {
            var s = 31 - Ae(r);
            i = 1 << s, s = t[s], s > l && (l = s), r &= ~i;
          }
          if (r = l, r = Y() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Jd(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = Fi(Ot.bind(null, e, de, Ze), r);
            break;
          }
          Ot(e, de, Ze);
          break;
        case 5:
          Ot(e, de, Ze);
          break;
        default:
          throw Error(w(329));
      }
    }
  }
  return ve(e, Y()), e.callbackNode === n ? kc.bind(null, e) : null;
}
function ls(e, t) {
  var n = Jn;
  return e.current.memoizedState.isDehydrated && (Ut(e, t).flags |= 256), e = Sl(e, t), e !== 2 && (t = de, de = n, t !== null && is(t)), e;
}
function is(e) {
  de === null ? de = e : de.push.apply(de, e);
}
function qd(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var l = n[r], i = l.getSnapshot;
        l = l.value;
        try {
          if (!$e(i(), l)) return !1;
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
function vt(e, t) {
  for (t &= ~Gs, t &= ~Ol, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - Ae(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function du(e) {
  if (M & 6) throw Error(w(327));
  gn();
  var t = ll(e, 0);
  if (!(t & 1)) return ve(e, Y()), null;
  var n = Sl(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = Li(e);
    r !== 0 && (t = r, n = ls(e, r));
  }
  if (n === 1) throw n = mr, Ut(e, 0), vt(e, t), ve(e, Y()), n;
  if (n === 6) throw Error(w(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, Ot(e, de, Ze), ve(e, Y()), null;
}
function Ys(e, t) {
  var n = M;
  M |= 1;
  try {
    return e(t);
  } finally {
    M = n, M === 0 && (Cn = Y() + 500, Rl && Tt());
  }
}
function Gt(e) {
  gt !== null && gt.tag === 0 && !(M & 6) && gn();
  var t = M;
  M |= 1;
  var n = Pe.transition, r = O;
  try {
    if (Pe.transition = null, O = 1, e) return e();
  } finally {
    O = r, Pe.transition = n, M = t, !(M & 6) && Tt();
  }
}
function Xs() {
  ge = dn.current, V(dn);
}
function Ut(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, Pd(n)), X !== null) for (n = X.return; n !== null; ) {
    var r = n;
    switch (zs(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && al();
        break;
      case 3:
        En(), V(he), V(se), Fs();
        break;
      case 5:
        As(r);
        break;
      case 4:
        En();
        break;
      case 13:
        V(W);
        break;
      case 19:
        V(W);
        break;
      case 10:
        Is(r.type._context);
        break;
      case 22:
      case 23:
        Xs();
    }
    n = n.return;
  }
  if (b = e, X = e = Ct(e.current, null), te = ge = t, J = 0, mr = null, Gs = Ol = Qt = 0, de = Jn = null, Ft !== null) {
    for (t = 0; t < Ft.length; t++) if (n = Ft[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var l = r.next, i = n.pending;
      if (i !== null) {
        var s = i.next;
        i.next = l, r.next = s;
      }
      n.pending = r;
    }
    Ft = null;
  }
  return e;
}
function wc(e, t) {
  do {
    var n = X;
    try {
      if (Rs(), Kr.current = gl, yl) {
        for (var r = Q.memoizedState; r !== null; ) {
          var l = r.queue;
          l !== null && (l.pending = null), r = r.next;
        }
        yl = !1;
      }
      if (Wt = 0, q = Z = Q = null, Xn = !1, dr = 0, Qs.current = null, n === null || n.return === null) {
        J = 1, mr = t, X = null;
        break;
      }
      e: {
        var i = e, s = n.return, o = n, a = t;
        if (t = te, o.flags |= 32768, a !== null && typeof a == "object" && typeof a.then == "function") {
          var f = a, y = o, h = y.tag;
          if (!(y.mode & 1) && (h === 0 || h === 11 || h === 15)) {
            var m = y.alternate;
            m ? (y.updateQueue = m.updateQueue, y.memoizedState = m.memoizedState, y.lanes = m.lanes) : (y.updateQueue = null, y.memoizedState = null);
          }
          var k = bo(s);
          if (k !== null) {
            k.flags &= -257, eu(k, s, o, i, t), k.mode & 1 && qo(i, f, t), t = k, a = f;
            var v = t.updateQueue;
            if (v === null) {
              var g = /* @__PURE__ */ new Set();
              g.add(a), t.updateQueue = g;
            } else v.add(a);
            break e;
          } else {
            if (!(t & 1)) {
              qo(i, f, t), Zs();
              break e;
            }
            a = Error(w(426));
          }
        } else if (H && o.mode & 1) {
          var z = bo(s);
          if (z !== null) {
            !(z.flags & 65536) && (z.flags |= 256), eu(z, s, o, i, t), Ls(jn(a, o));
            break e;
          }
        }
        i = a = jn(a, o), J !== 4 && (J = 2), Jn === null ? Jn = [i] : Jn.push(i), i = s;
        do {
          switch (i.tag) {
            case 3:
              i.flags |= 65536, t &= -t, i.lanes |= t;
              var d = lc(i, a, t);
              Go(i, d);
              break e;
            case 1:
              o = a;
              var c = i.type, p = i.stateNode;
              if (!(i.flags & 128) && (typeof c.getDerivedStateFromError == "function" || p !== null && typeof p.componentDidCatch == "function" && (Et === null || !Et.has(p)))) {
                i.flags |= 65536, t &= -t, i.lanes |= t;
                var x = ic(i, o, t);
                Go(i, x);
                break e;
              }
          }
          i = i.return;
        } while (i !== null);
      }
      Ec(n);
    } catch (S) {
      t = S, X === n && n !== null && (X = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function Sc() {
  var e = xl.current;
  return xl.current = gl, e === null ? gl : e;
}
function Zs() {
  (J === 0 || J === 3 || J === 2) && (J = 4), b === null || !(Qt & 268435455) && !(Ol & 268435455) || vt(b, te);
}
function Sl(e, t) {
  var n = M;
  M |= 2;
  var r = Sc();
  (b !== e || te !== t) && (Ze = null, Ut(e, t));
  do
    try {
      bd();
      break;
    } catch (l) {
      wc(e, l);
    }
  while (!0);
  if (Rs(), M = n, xl.current = r, X !== null) throw Error(w(261));
  return b = null, te = 0, J;
}
function bd() {
  for (; X !== null; ) Nc(X);
}
function ep() {
  for (; X !== null && !jf(); ) Nc(X);
}
function Nc(e) {
  var t = Cc(e.alternate, e, ge);
  e.memoizedProps = e.pendingProps, t === null ? Ec(e) : X = t, Qs.current = null;
}
function Ec(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = Kd(n, t), n !== null) {
        n.flags &= 32767, X = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        J = 6, X = null;
        return;
      }
    } else if (n = Gd(n, t, ge), n !== null) {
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
function Ot(e, t, n) {
  var r = O, l = Pe.transition;
  try {
    Pe.transition = null, O = 1, tp(e, t, n, r);
  } finally {
    Pe.transition = l, O = r;
  }
  return null;
}
function tp(e, t, n, r) {
  do
    gn();
  while (gt !== null);
  if (M & 6) throw Error(w(327));
  n = e.finishedWork;
  var l = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(w(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var i = n.lanes | n.childLanes;
  if (Mf(e, i), e === b && (X = b = null, te = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || Ar || (Ar = !0, _c(rl, function() {
    return gn(), null;
  })), i = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || i) {
    i = Pe.transition, Pe.transition = null;
    var s = O;
    O = 1;
    var o = M;
    M |= 4, Qs.current = null, Xd(e, n), gc(n, e), wd(Oi), il = !!Mi, Oi = Mi = null, e.current = n, Zd(n), Cf(), M = o, O = s, Pe.transition = i;
  } else e.current = n;
  if (Ar && (Ar = !1, gt = e, wl = l), i = e.pendingLanes, i === 0 && (Et = null), zf(n.stateNode), ve(e, Y()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) l = t[n], r(l.value, { componentStack: l.stack, digest: l.digest });
  if (kl) throw kl = !1, e = ns, ns = null, e;
  return wl & 1 && e.tag !== 0 && gn(), i = e.pendingLanes, i & 1 ? e === rs ? qn++ : (qn = 0, rs = e) : qn = 0, Tt(), null;
}
function gn() {
  if (gt !== null) {
    var e = la(wl), t = Pe.transition, n = O;
    try {
      if (Pe.transition = null, O = 16 > e ? 16 : e, gt === null) var r = !1;
      else {
        if (e = gt, gt = null, wl = 0, M & 6) throw Error(w(331));
        var l = M;
        for (M |= 4, E = e.current; E !== null; ) {
          var i = E, s = i.child;
          if (E.flags & 16) {
            var o = i.deletions;
            if (o !== null) {
              for (var a = 0; a < o.length; a++) {
                var f = o[a];
                for (E = f; E !== null; ) {
                  var y = E;
                  switch (y.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Zn(8, y, i);
                  }
                  var h = y.child;
                  if (h !== null) h.return = y, E = h;
                  else for (; E !== null; ) {
                    y = E;
                    var m = y.sibling, k = y.return;
                    if (mc(y), y === f) {
                      E = null;
                      break;
                    }
                    if (m !== null) {
                      m.return = k, E = m;
                      break;
                    }
                    E = k;
                  }
                }
              }
              var v = i.alternate;
              if (v !== null) {
                var g = v.child;
                if (g !== null) {
                  v.child = null;
                  do {
                    var z = g.sibling;
                    g.sibling = null, g = z;
                  } while (g !== null);
                }
              }
              E = i;
            }
          }
          if (i.subtreeFlags & 2064 && s !== null) s.return = i, E = s;
          else e: for (; E !== null; ) {
            if (i = E, i.flags & 2048) switch (i.tag) {
              case 0:
              case 11:
              case 15:
                Zn(9, i, i.return);
            }
            var d = i.sibling;
            if (d !== null) {
              d.return = i.return, E = d;
              break e;
            }
            E = i.return;
          }
        }
        var c = e.current;
        for (E = c; E !== null; ) {
          s = E;
          var p = s.child;
          if (s.subtreeFlags & 2064 && p !== null) p.return = s, E = p;
          else e: for (s = c; E !== null; ) {
            if (o = E, o.flags & 2048) try {
              switch (o.tag) {
                case 0:
                case 11:
                case 15:
                  Ml(9, o);
              }
            } catch (S) {
              K(o, o.return, S);
            }
            if (o === s) {
              E = null;
              break e;
            }
            var x = o.sibling;
            if (x !== null) {
              x.return = o.return, E = x;
              break e;
            }
            E = o.return;
          }
        }
        if (M = l, Tt(), Qe && typeof Qe.onPostCommitFiberRoot == "function") try {
          Qe.onPostCommitFiberRoot(_l, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      O = n, Pe.transition = t;
    }
  }
  return !1;
}
function pu(e, t, n) {
  t = jn(n, t), t = lc(e, t, 1), e = Nt(e, t, 1), t = ae(), e !== null && (yr(e, 1, t), ve(e, t));
}
function K(e, t, n) {
  if (e.tag === 3) pu(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      pu(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (Et === null || !Et.has(r))) {
        e = jn(n, e), e = ic(t, e, 1), t = Nt(t, e, 1), e = ae(), t !== null && (yr(t, 1, e), ve(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function np(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = ae(), e.pingedLanes |= e.suspendedLanes & n, b === e && (te & n) === n && (J === 4 || J === 3 && (te & 130023424) === te && 500 > Y() - Ks ? Ut(e, 0) : Gs |= n), ve(e, t);
}
function jc(e, t) {
  t === 0 && (e.mode & 1 ? (t = _r, _r <<= 1, !(_r & 130023424) && (_r = 4194304)) : t = 1);
  var n = ae();
  e = rt(e, t), e !== null && (yr(e, t, n), ve(e, n));
}
function rp(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), jc(e, n);
}
function lp(e, t) {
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
      throw Error(w(314));
  }
  r !== null && r.delete(t), jc(e, n);
}
var Cc;
Cc = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || he.current) pe = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return pe = !1, Qd(e, t, n);
    pe = !!(e.flags & 131072);
  }
  else pe = !1, H && t.flags & 1048576 && La(t, dl, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      Xr(e, t), e = t.pendingProps;
      var l = wn(t, se.current);
      yn(t, n), l = Us(null, t, r, e, l, n);
      var i = Vs();
      return t.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, me(r) ? (i = !0, cl(t)) : i = !1, t.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, Ms(t), l.updater = Dl, t.stateNode = l, l._reactInternals = t, Qi(t, r, e, n), t = Yi(null, t, r, !0, i, n)) : (t.tag = 0, H && i && Ps(t), ue(null, t, l, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (Xr(e, t), e = t.pendingProps, l = r._init, r = l(r._payload), t.type = r, l = t.tag = sp(r), e = De(r, e), l) {
          case 0:
            t = Ki(null, t, r, e, n);
            break e;
          case 1:
            t = ru(null, t, r, e, n);
            break e;
          case 11:
            t = tu(null, t, r, e, n);
            break e;
          case 14:
            t = nu(null, t, r, De(r.type, e), n);
            break e;
        }
        throw Error(w(
          306,
          r,
          ""
        ));
      }
      return t;
    case 0:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : De(r, l), Ki(e, t, r, l, n);
    case 1:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : De(r, l), ru(e, t, r, l, n);
    case 3:
      e: {
        if (ac(t), e === null) throw Error(w(387));
        r = t.pendingProps, i = t.memoizedState, l = i.element, Oa(e, t), ml(t, r, null, n);
        var s = t.memoizedState;
        if (r = s.element, i.isDehydrated) if (i = { element: r, isDehydrated: !1, cache: s.cache, pendingSuspenseBoundaries: s.pendingSuspenseBoundaries, transitions: s.transitions }, t.updateQueue.baseState = i, t.memoizedState = i, t.flags & 256) {
          l = jn(Error(w(423)), t), t = lu(e, t, r, n, l);
          break e;
        } else if (r !== l) {
          l = jn(Error(w(424)), t), t = lu(e, t, r, n, l);
          break e;
        } else for (xe = St(t.stateNode.containerInfo.firstChild), ke = t, H = !0, Oe = null, n = Da(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (Sn(), r === l) {
            t = lt(e, t, n);
            break e;
          }
          ue(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return Aa(t), e === null && Bi(t), r = t.type, l = t.pendingProps, i = e !== null ? e.memoizedProps : null, s = l.children, Ai(r, l) ? s = null : i !== null && Ai(r, i) && (t.flags |= 32), uc(e, t), ue(e, t, s, n), t.child;
    case 6:
      return e === null && Bi(t), null;
    case 13:
      return cc(e, t, n);
    case 4:
      return Os(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Nn(t, null, r, n) : ue(e, t, r, n), t.child;
    case 11:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : De(r, l), tu(e, t, r, l, n);
    case 7:
      return ue(e, t, t.pendingProps, n), t.child;
    case 8:
      return ue(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return ue(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, l = t.pendingProps, i = t.memoizedProps, s = l.value, F(pl, r._currentValue), r._currentValue = s, i !== null) if ($e(i.value, s)) {
          if (i.children === l.children && !he.current) {
            t = lt(e, t, n);
            break e;
          }
        } else for (i = t.child, i !== null && (i.return = t); i !== null; ) {
          var o = i.dependencies;
          if (o !== null) {
            s = i.child;
            for (var a = o.firstContext; a !== null; ) {
              if (a.context === r) {
                if (i.tag === 1) {
                  a = et(-1, n & -n), a.tag = 2;
                  var f = i.updateQueue;
                  if (f !== null) {
                    f = f.shared;
                    var y = f.pending;
                    y === null ? a.next = a : (a.next = y.next, y.next = a), f.pending = a;
                  }
                }
                i.lanes |= n, a = i.alternate, a !== null && (a.lanes |= n), Hi(
                  i.return,
                  n,
                  t
                ), o.lanes |= n;
                break;
              }
              a = a.next;
            }
          } else if (i.tag === 10) s = i.type === t.type ? null : i.child;
          else if (i.tag === 18) {
            if (s = i.return, s === null) throw Error(w(341));
            s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), Hi(s, n, t), s = i.sibling;
          } else s = i.child;
          if (s !== null) s.return = i;
          else for (s = i; s !== null; ) {
            if (s === t) {
              s = null;
              break;
            }
            if (i = s.sibling, i !== null) {
              i.return = s.return, s = i;
              break;
            }
            s = s.return;
          }
          i = s;
        }
        ue(e, t, l.children, n), t = t.child;
      }
      return t;
    case 9:
      return l = t.type, r = t.pendingProps.children, yn(t, n), l = ze(l), r = r(l), t.flags |= 1, ue(e, t, r, n), t.child;
    case 14:
      return r = t.type, l = De(r, t.pendingProps), l = De(r.type, l), nu(e, t, r, l, n);
    case 15:
      return sc(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, l = t.pendingProps, l = t.elementType === r ? l : De(r, l), Xr(e, t), t.tag = 1, me(r) ? (e = !0, cl(t)) : e = !1, yn(t, n), rc(t, r, l), Qi(t, r, l, n), Yi(null, t, r, !0, e, n);
    case 19:
      return fc(e, t, n);
    case 22:
      return oc(e, t, n);
  }
  throw Error(w(156, t.tag));
};
function _c(e, t) {
  return ea(e, t);
}
function ip(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function _e(e, t, n, r) {
  return new ip(e, t, n, r);
}
function Js(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function sp(e) {
  if (typeof e == "function") return Js(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === vs) return 11;
    if (e === ys) return 14;
  }
  return 2;
}
function Ct(e, t) {
  var n = e.alternate;
  return n === null ? (n = _e(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function qr(e, t, n, r, l, i) {
  var s = 2;
  if (r = e, typeof e == "function") Js(e) && (s = 1);
  else if (typeof e == "string") s = 5;
  else e: switch (e) {
    case tn:
      return Vt(n.children, l, i, t);
    case ms:
      s = 8, l |= 8;
      break;
    case mi:
      return e = _e(12, n, t, l | 2), e.elementType = mi, e.lanes = i, e;
    case vi:
      return e = _e(13, n, t, l), e.elementType = vi, e.lanes = i, e;
    case yi:
      return e = _e(19, n, t, l), e.elementType = yi, e.lanes = i, e;
    case Au:
      return Al(n, l, i, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case Mu:
          s = 10;
          break e;
        case Ou:
          s = 9;
          break e;
        case vs:
          s = 11;
          break e;
        case ys:
          s = 14;
          break e;
        case pt:
          s = 16, r = null;
          break e;
      }
      throw Error(w(130, e == null ? e : typeof e, ""));
  }
  return t = _e(s, n, t, l), t.elementType = e, t.type = r, t.lanes = i, t;
}
function Vt(e, t, n, r) {
  return e = _e(7, e, r, t), e.lanes = n, e;
}
function Al(e, t, n, r) {
  return e = _e(22, e, r, t), e.elementType = Au, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function di(e, t, n) {
  return e = _e(6, e, null, t), e.lanes = n, e;
}
function pi(e, t, n) {
  return t = _e(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function op(e, t, n, r, l) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Kl(0), this.expirationTimes = Kl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Kl(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
}
function qs(e, t, n, r, l, i, s, o, a) {
  return e = new op(e, t, n, o, a), t === 1 ? (t = 1, i === !0 && (t |= 8)) : t = 0, i = _e(3, null, null, t), e.current = i, i.stateNode = e, i.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Ms(i), e;
}
function up(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: en, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function Pc(e) {
  if (!e) return Pt;
  e = e._reactInternals;
  e: {
    if (Yt(e) !== e || e.tag !== 1) throw Error(w(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if (me(t.type)) {
            t = t.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      t = t.return;
    } while (t !== null);
    throw Error(w(171));
  }
  if (e.tag === 1) {
    var n = e.type;
    if (me(n)) return Pa(e, n, t);
  }
  return t;
}
function zc(e, t, n, r, l, i, s, o, a) {
  return e = qs(n, r, !0, e, l, i, s, o, a), e.context = Pc(null), n = e.current, r = ae(), l = jt(n), i = et(r, l), i.callback = t ?? null, Nt(n, i, l), e.current.lanes = l, yr(e, l, r), ve(e, r), e;
}
function Fl(e, t, n, r) {
  var l = t.current, i = ae(), s = jt(l);
  return n = Pc(n), t.context === null ? t.context = n : t.pendingContext = n, t = et(i, s), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = Nt(l, t, s), e !== null && (Fe(e, l, s, i), Gr(e, l, s)), s;
}
function Nl(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function hu(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function bs(e, t) {
  hu(e, t), (e = e.alternate) && hu(e, t);
}
function ap() {
  return null;
}
var Lc = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function eo(e) {
  this._internalRoot = e;
}
$l.prototype.render = eo.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(w(409));
  Fl(e, t, null, null);
};
$l.prototype.unmount = eo.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Gt(function() {
      Fl(null, e, null, null);
    }), t[nt] = null;
  }
};
function $l(e) {
  this._internalRoot = e;
}
$l.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = oa();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < mt.length && t !== 0 && t < mt[n].priority; n++) ;
    mt.splice(n, 0, e), n === 0 && aa(e);
  }
};
function to(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function Ul(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function mu() {
}
function cp(e, t, n, r, l) {
  if (l) {
    if (typeof r == "function") {
      var i = r;
      r = function() {
        var f = Nl(s);
        i.call(f);
      };
    }
    var s = zc(t, r, e, 0, null, !1, !1, "", mu);
    return e._reactRootContainer = s, e[nt] = s.current, or(e.nodeType === 8 ? e.parentNode : e), Gt(), s;
  }
  for (; l = e.lastChild; ) e.removeChild(l);
  if (typeof r == "function") {
    var o = r;
    r = function() {
      var f = Nl(a);
      o.call(f);
    };
  }
  var a = qs(e, 0, !1, null, null, !1, !1, "", mu);
  return e._reactRootContainer = a, e[nt] = a.current, or(e.nodeType === 8 ? e.parentNode : e), Gt(function() {
    Fl(t, a, n, r);
  }), a;
}
function Vl(e, t, n, r, l) {
  var i = n._reactRootContainer;
  if (i) {
    var s = i;
    if (typeof l == "function") {
      var o = l;
      l = function() {
        var a = Nl(s);
        o.call(a);
      };
    }
    Fl(t, s, e, l);
  } else s = cp(n, t, e, l, r);
  return Nl(s);
}
ia = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = Bn(t.pendingLanes);
        n !== 0 && (ks(t, n | 1), ve(t, Y()), !(M & 6) && (Cn = Y() + 500, Tt()));
      }
      break;
    case 13:
      Gt(function() {
        var r = rt(e, 1);
        if (r !== null) {
          var l = ae();
          Fe(r, e, 1, l);
        }
      }), bs(e, 1);
  }
};
ws = function(e) {
  if (e.tag === 13) {
    var t = rt(e, 134217728);
    if (t !== null) {
      var n = ae();
      Fe(t, e, 134217728, n);
    }
    bs(e, 134217728);
  }
};
sa = function(e) {
  if (e.tag === 13) {
    var t = jt(e), n = rt(e, t);
    if (n !== null) {
      var r = ae();
      Fe(n, e, t, r);
    }
    bs(e, t);
  }
};
oa = function() {
  return O;
};
ua = function(e, t) {
  var n = O;
  try {
    return O = e, t();
  } finally {
    O = n;
  }
};
_i = function(e, t, n) {
  switch (t) {
    case "input":
      if (ki(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var l = Tl(r);
            if (!l) throw Error(w(90));
            $u(r), ki(r, l);
          }
        }
      }
      break;
    case "textarea":
      Vu(e, n);
      break;
    case "select":
      t = n.value, t != null && pn(e, !!n.multiple, t, !1);
  }
};
Yu = Ys;
Xu = Gt;
var fp = { usingClientEntryPoint: !1, Events: [xr, sn, Tl, Gu, Ku, Ys] }, $n = { findFiberByHostInstance: At, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, dp = { bundleType: $n.bundleType, version: $n.version, rendererPackageName: $n.rendererPackageName, rendererConfig: $n.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: it.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = qu(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: $n.findFiberByHostInstance || ap, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var Fr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!Fr.isDisabled && Fr.supportsFiber) try {
    _l = Fr.inject(dp), Qe = Fr;
  } catch {
  }
}
Se.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = fp;
Se.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!to(t)) throw Error(w(200));
  return up(e, t, null, n);
};
Se.createRoot = function(e, t) {
  if (!to(e)) throw Error(w(299));
  var n = !1, r = "", l = Lc;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (l = t.onRecoverableError)), t = qs(e, 1, !1, null, null, n, !1, r, l), e[nt] = t.current, or(e.nodeType === 8 ? e.parentNode : e), new eo(t);
};
Se.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(w(188)) : (e = Object.keys(e).join(","), Error(w(268, e)));
  return e = qu(t), e = e === null ? null : e.stateNode, e;
};
Se.flushSync = function(e) {
  return Gt(e);
};
Se.hydrate = function(e, t, n) {
  if (!Ul(t)) throw Error(w(200));
  return Vl(null, e, t, !0, n);
};
Se.hydrateRoot = function(e, t, n) {
  if (!to(e)) throw Error(w(405));
  var r = n != null && n.hydratedSources || null, l = !1, i = "", s = Lc;
  if (n != null && (n.unstable_strictMode === !0 && (l = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onRecoverableError !== void 0 && (s = n.onRecoverableError)), t = zc(t, null, e, 1, n ?? null, l, !1, i, s), e[nt] = t.current, or(e), r) for (e = 0; e < r.length; e++) n = r[e], l = n._getVersion, l = l(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, l] : t.mutableSourceEagerHydrationData.push(
    n,
    l
  );
  return new $l(t);
};
Se.render = function(e, t, n) {
  if (!Ul(t)) throw Error(w(200));
  return Vl(null, e, t, !1, n);
};
Se.unmountComponentAtNode = function(e) {
  if (!Ul(e)) throw Error(w(40));
  return e._reactRootContainer ? (Gt(function() {
    Vl(null, null, e, !1, function() {
      e._reactRootContainer = null, e[nt] = null;
    });
  }), !0) : !1;
};
Se.unstable_batchedUpdates = Ys;
Se.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!Ul(n)) throw Error(w(200));
  if (e == null || e._reactInternals === void 0) throw Error(w(38));
  return Vl(e, t, n, !1, r);
};
Se.version = "18.3.1-next-f1338f8080-20240426";
function Tc() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Tc);
    } catch (e) {
      console.error(e);
    }
}
Tc(), Tu.exports = Se;
var pp = Tu.exports, Rc, vu = pp;
Rc = vu.createRoot, vu.hydrateRoot;
let Ic = "", ss = null, br = null;
function hp(e) {
  e.base !== void 0 && (Ic = (e.base ?? "").replace(/\/+$/, "")), e.token !== void 0 && (ss = e.token ? e.token : null), e.onUnauthorized !== void 0 && (br = e.onUnauthorized);
}
class wr extends Error {
  constructor(t = Dc) {
    super(t), this.name = "UnauthorizedError";
  }
}
function Xt() {
  try {
    br == null || br();
  } catch {
  }
}
function Ke() {
  return ss ? { Authorization: `Bearer ${ss}` } : {};
}
function Ye(e) {
  return `${Ic}${e}`;
}
const Dc = "Authentification requise : la session n’est pas reconnue";
async function Ln(e) {
  if (e.status === 401)
    throw Xt(), new wr();
  if (!e.ok)
    throw new Error(`HTTP ${e.status} ${e.statusText}`);
  return e.json();
}
async function mp(e) {
  const t = await fetch(Ye(`/api/analyses/${encodeURIComponent(e)}`), {
    method: "POST",
    headers: Ke()
  });
  return Ln(t);
}
async function vp() {
  const e = await fetch(Ye("/api/scans"), { headers: Ke() });
  if (e.status === 401)
    throw Xt(), new wr();
  if (e.status === 503) {
    const t = await e.json().catch(() => ({}));
    throw new Error(t.error ?? "Module scan injoignable — réessayez dans un instant");
  }
  return Ln(e);
}
async function yp(e) {
  const t = await fetch(Ye(`/api/analyses/${encodeURIComponent(e)}`), {
    headers: Ke()
  });
  return t.status === 404 ? null : Ln(t);
}
async function gp(e) {
  const t = await fetch(Ye(`/api/reports/${encodeURIComponent(e)}`), {
    headers: Ke()
  });
  return t.status === 404 ? null : Ln(t);
}
async function xp() {
  const e = await fetch(Ye("/api/reports"), { headers: Ke() });
  if (e.status === 401)
    throw Xt(), new wr();
  return Ln(e);
}
async function yu(e) {
  const t = await fetch(Ye(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    method: "POST",
    headers: Ke()
  });
  return Ln(t);
}
async function kp(e) {
  const t = await fetch(Ye(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    headers: Ke()
  });
  return t.status === 401 ? (Xt(), !1) : t.ok ? (t.headers.get("content-type") ?? "").includes("application/pdf") : !1;
}
async function wp(e) {
  const t = await fetch(Ye(`/api/reports/${encodeURIComponent(e)}/pdf`), {
    headers: Ke()
  });
  if (t.status === 401)
    throw Xt(), new wr();
  if (!t.ok)
    throw new Error(`HTTP ${t.status} ${t.statusText}`);
  const n = await t.blob(), r = URL.createObjectURL(n), l = document.createElement("a");
  l.href = r, l.download = `report-${e}.pdf`, document.body.appendChild(l), l.click(), l.remove(), URL.revokeObjectURL(r);
}
async function Sp(e) {
  let t;
  try {
    t = await fetch(Ye(`/api/analyses/${encodeURIComponent(e)}/chat`), {
      headers: Ke()
    });
  } catch {
    return [];
  }
  if (t.status === 401)
    return Xt(), [];
  if (!t.ok) return [];
  try {
    const n = await t.json();
    return Array.isArray(n.messages) ? n.messages : [];
  } catch {
    return [];
  }
}
async function Np(e, t, n, r) {
  let l;
  try {
    l = await fetch(Ye(`/api/analyses/${encodeURIComponent(e)}/chat`), {
      method: "POST",
      headers: { ...Ke(), "Content-Type": "application/json" },
      body: JSON.stringify({ message: t, history: n })
    });
  } catch {
    r.onError("Connexion à l'API impossible");
    return;
  }
  if (l.status === 401) {
    Xt(), r.onError(Dc);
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
  const i = l.body.getReader(), s = new TextDecoder();
  let o = "", a = null;
  try {
    for (; ; ) {
      const { done: f, value: y } = await i.read();
      if (f) break;
      o += s.decode(y, { stream: !0 });
      let h;
      for (; (h = o.indexOf(`

`)) >= 0; ) {
        const m = o.slice(0, h);
        o = o.slice(h + 2);
        const k = Ep(m);
        k.type === "token" ? r.onToken(k.token) : k.type === "done" ? a = "done" : k.type === "error" && (r.onError(k.message), a = "error");
      }
    }
  } catch {
    r.onError("Flux interrompu");
    return;
  }
  a === "done" ? r.onDone() : a === null && r.onError("Flux interrompu");
}
function Ep(e) {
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
function Ue({ size: e = 16, ...t } = {}) {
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
function jp(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue({ ...e, size: e.size ?? 22 }), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 3 4.5 5.8v6.1c0 4.6 3.1 8 7.5 9.1 4.4-1.1 7.5-4.5 7.5-9.1V5.8L12 3Z" }),
    /* @__PURE__ */ u.jsx("path", { d: "m8.8 12.2 2.4 2.4 4.4-4.8" })
  ] });
}
function Mc(e) {
  return /* @__PURE__ */ u.jsx("svg", { ...Ue(e), children: /* @__PURE__ */ u.jsx("path", { d: "M7 4.5v15l12-7.5-12-7.5Z", fill: "currentColor", stroke: "none" }) });
}
function Oc(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 3v11" }),
    /* @__PURE__ */ u.jsx("path", { d: "m7.5 10 4.5 4.5L16.5 10" }),
    /* @__PURE__ */ u.jsx("path", { d: "M4.5 19.5h15" })
  ] });
}
function Cp(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M20 11a8 8 0 1 0-2.3 5.7" }),
    /* @__PURE__ */ u.jsx("path", { d: "M20 4.5V11h-6.5" })
  ] });
}
function _p(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ u.jsx("path", { d: "M12 7.5V12l3 2" })
  ] });
}
function Pp(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 3 4 7v10l8 4 8-4V7l-8-4Z" }),
    /* @__PURE__ */ u.jsx("path", { d: "M4 7l8 4 8-4" }),
    /* @__PURE__ */ u.jsx("path", { d: "M12 11v10" })
  ] });
}
function os(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ u.jsx("circle", { cx: "12", cy: "12", r: "4.5" }),
    /* @__PURE__ */ u.jsx("path", { d: "M12 12 18 6" }),
    /* @__PURE__ */ u.jsx("circle", { cx: "12", cy: "12", r: "1", fill: "currentColor", stroke: "none" })
  ] });
}
function Ac(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 3.5 13.8 9 19.5 10.8 13.8 12.6 12 18.2 10.2 12.6 4.5 10.8 10.2 9 12 3.5Z" }),
    /* @__PURE__ */ u.jsx("path", { d: "M18.5 16.5 19.3 19l2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8.8-2.5Z" })
  ] });
}
function xn(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "M12 4 2.8 20h18.4L12 4Z" }),
    /* @__PURE__ */ u.jsx("path", { d: "M12 10v4.5" }),
    /* @__PURE__ */ u.jsx("circle", { cx: "12", cy: "17.4", r: "1", fill: "currentColor", stroke: "none" })
  ] });
}
function El(e) {
  return /* @__PURE__ */ u.jsx("svg", { ...Ue(e), children: /* @__PURE__ */ u.jsx("path", { d: "m5 12.5 4.5 4.5L19 7" }) });
}
function zp(e) {
  return /* @__PURE__ */ u.jsxs("svg", { ...Ue(e), children: [
    /* @__PURE__ */ u.jsx("path", { d: "m5 7 5 5-5 5" }),
    /* @__PURE__ */ u.jsx("path", { d: "M12.5 17.5H19" })
  ] });
}
const Lp = [
  "Résume les vulnérabilités critiques",
  "Que dois-je corriger en premier ?",
  "Pourquoi ce correctif est-il urgent ?"
];
function Tp({ scanId: e }) {
  const [t, n] = T.useState([]), [r, l] = T.useState(!0), [i, s] = T.useState(""), [o, a] = T.useState(""), [f, y] = T.useState(!1), [h, m] = T.useState(null), k = T.useRef(null);
  T.useEffect(() => {
    let g = !1;
    return l(!0), n([]), Sp(e).then((z) => {
      g || n(z);
    }).finally(() => {
      g || l(!1);
    }), () => {
      g = !0;
    };
  }, [e]), T.useEffect(() => {
    const g = k.current;
    g && (g.scrollTop = g.scrollHeight);
  }, [t, i, h]);
  const v = async (g) => {
    const z = g.trim();
    if (!z || f) return;
    a(""), m(null), s(""), y(!0);
    const d = [...t];
    n((p) => [...p, { role: "user", content: z }]);
    let c = "";
    try {
      await Np(e, z, d, {
        onToken: (p) => {
          c += p, s(c);
        },
        onDone: () => {
          n((p) => [...p, { role: "assistant", content: c }]), s(""), y(!1);
        },
        onError: (p) => {
          c && n((x) => [...x, { role: "assistant", content: c }]), m(p), s(""), y(!1);
        }
      });
    } catch {
      m("Erreur inattendue"), s(""), y(!1);
    }
  };
  return /* @__PURE__ */ u.jsxs("section", { className: "chat-panel", "aria-label": "Conversation avec l'assistant IA", children: [
    /* @__PURE__ */ u.jsxs("header", { className: "chat-head", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
        /* @__PURE__ */ u.jsx(Ac, { size: 13 }),
        "Conversation IA"
      ] }),
      /* @__PURE__ */ u.jsx("span", { className: "chat-meta", children: "streaming" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "chat-log", ref: k, children: [
      t.length === 0 && !f && !r && /* @__PURE__ */ u.jsx("div", { className: "chat-empty", children: "Posez une question sur cette analyse. L'assistant répond uniquement à partir du rapport et du corpus CVE." }),
      t.map((g, z) => /* @__PURE__ */ u.jsxs("div", { className: `chat-msg chat-msg--${g.role}`, children: [
        /* @__PURE__ */ u.jsx("span", { className: "chat-role", children: g.role === "user" ? "Vous" : "DevGuard" }),
        /* @__PURE__ */ u.jsx("div", { className: "chat-bubble", children: g.content })
      ] }, z)),
      f && /* @__PURE__ */ u.jsxs("div", { className: "chat-msg chat-msg--assistant chat-msg--streaming", children: [
        /* @__PURE__ */ u.jsx("span", { className: "chat-role", children: "DevGuard" }),
        /* @__PURE__ */ u.jsxs("div", { className: "chat-bubble", children: [
          i || "…",
          /* @__PURE__ */ u.jsx("span", { className: "chat-caret", "aria-hidden": "true" })
        ] })
      ] }),
      h && /* @__PURE__ */ u.jsx("div", { className: "chat-error", role: "alert", children: h })
    ] }),
    t.length === 0 && !f && !r && /* @__PURE__ */ u.jsx("div", { className: "chat-suggestions", children: Lp.map((g) => /* @__PURE__ */ u.jsx(
      "button",
      {
        type: "button",
        className: "chip-btn",
        onClick: () => void v(g),
        children: g
      },
      g
    )) }),
    /* @__PURE__ */ u.jsxs(
      "form",
      {
        className: "chat-form",
        onSubmit: (g) => {
          g.preventDefault(), v(o);
        },
        children: [
          /* @__PURE__ */ u.jsx(
            "input",
            {
              className: "chat-input",
              value: o,
              placeholder: "Poser une question sur l'analyse…",
              onChange: (g) => a(g.target.value),
              disabled: f,
              "aria-label": "Votre question"
            }
          ),
          /* @__PURE__ */ u.jsx("button", { type: "submit", className: "btn btn-primary", disabled: f || !o.trim(), children: f ? "…" : "Envoyer" })
        ]
      }
    )
  ] });
}
const Rp = {
  TERMINATED: "Terminé",
  FAILED: "Échec",
  IN_PROGRESS: "En cours",
  PENDING: "En attente",
  SCANNING: "Scan en cours"
};
function Ip(e) {
  return e === "TERMINATED" ? "ok" : e === "FAILED" ? "danger" : e === "IN_PROGRESS" || e === "SCANNING" || e === "PENDING" ? "warn" : "muted";
}
function Dp(e) {
  if (!e) return "";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}
function Fc({
  scans: e,
  loading: t,
  error: n,
  selectedId: r,
  disabled: l = !1,
  onSelect: i,
  onRefresh: s,
  labelledBy: o
}) {
  const a = T.useRef([]), f = e.findIndex((g) => g.scanId === r), [y, h] = T.useState(f >= 0 ? f : 0);
  T.useEffect(() => {
    f >= 0 && h(f);
  }, [f]), T.useEffect(() => {
    y > e.length - 1 && h(Math.max(0, e.length - 1));
  }, [y, e.length]);
  const m = (g, z) => {
    var c;
    if (l) return;
    let d = null;
    switch (g.key) {
      case "ArrowDown":
      case "ArrowRight":
        d = Math.min(z + 1, e.length - 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        d = Math.max(z - 1, 0);
        break;
      case "Home":
        d = 0;
        break;
      case "End":
        d = e.length - 1;
        break;
      case "Enter":
      case " ":
        g.preventDefault(), i(e[z]);
        return;
      default:
        return;
    }
    g.preventDefault(), h(d), (c = a.current[d]) == null || c.focus();
  }, k = e.length, v = t ? "Chargement des scans…" : n ? "Catalogue indisponible" : `${k} scan${k > 1 ? "s" : ""} disponible${k > 1 ? "s" : ""}`;
  return /* @__PURE__ */ u.jsxs("div", { className: `scan-picker${t ? " is-loading" : ""}`, children: [
    /* @__PURE__ */ u.jsxs("div", { className: "scan-picker-bar", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "scan-picker-count", role: "status", "aria-atomic": "true", children: [
        n && /* @__PURE__ */ u.jsx(xn, { size: 13, "aria-hidden": "true" }),
        v
      ] }),
      /* @__PURE__ */ u.jsxs(
        "button",
        {
          type: "button",
          className: "btn-text",
          onClick: s,
          disabled: t,
          "aria-label": "Actualiser la liste des scans",
          children: [
            /* @__PURE__ */ u.jsx(Cp, { size: 13 }),
            "Actualiser"
          ]
        }
      )
    ] }),
    n && /* @__PURE__ */ u.jsxs("p", { className: "scan-picker-error", role: "alert", children: [
      /* @__PURE__ */ u.jsx(xn, { size: 14 }),
      /* @__PURE__ */ u.jsx("span", { children: n })
    ] }),
    !n && t && k === 0 && /* @__PURE__ */ u.jsxs("ul", { className: "scan-list scan-list--skeleton", "aria-hidden": "true", children: [
      /* @__PURE__ */ u.jsxs("li", { className: "scan-row scan-row--skeleton", children: [
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--id" }),
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--meta" })
      ] }),
      /* @__PURE__ */ u.jsxs("li", { className: "scan-row scan-row--skeleton", children: [
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--id" }),
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--meta" })
      ] }),
      /* @__PURE__ */ u.jsxs("li", { className: "scan-row scan-row--skeleton", children: [
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--id" }),
        /* @__PURE__ */ u.jsx("span", { className: "scan-skel scan-skel--meta" })
      ] })
    ] }),
    !n && !t && k === 0 && /* @__PURE__ */ u.jsx("p", { className: "scan-picker-empty", children: "Aucun scan renvoyé par le module scan. Actualisez, ou vérifiez que le module est démarré." }),
    k > 0 && /* @__PURE__ */ u.jsx(
      "ul",
      {
        className: "scan-list",
        role: "radiogroup",
        "aria-labelledby": o,
        "aria-busy": t,
        "aria-disabled": l || void 0,
        children: e.map((g, z) => {
          const d = g.scanId === r, c = Ip(g.status);
          return /* @__PURE__ */ u.jsxs(
            "li",
            {
              ref: (p) => {
                a.current[z] = p;
              },
              role: "radio",
              "aria-checked": d,
              "aria-disabled": l || void 0,
              tabIndex: z === y ? 0 : -1,
              className: `scan-row${d ? " is-selected" : ""}${l ? " is-locked" : ""}`,
              onClick: () => {
                l || (h(z), i(g));
              },
              onKeyDown: (p) => m(p, z),
              children: [
                /* @__PURE__ */ u.jsx("span", { className: `scan-row-dot scan-row-dot--${c}`, "aria-hidden": "true" }),
                /* @__PURE__ */ u.jsxs("span", { className: "scan-row-main", children: [
                  /* @__PURE__ */ u.jsx("span", { className: "scan-row-id", children: g.scanId }),
                  /* @__PURE__ */ u.jsx("span", { className: "scan-row-image", children: g.image ?? "image inconnue" })
                ] }),
                /* @__PURE__ */ u.jsxs("span", { className: "scan-row-meta", children: [
                  /* @__PURE__ */ u.jsx("span", { className: "scan-row-scanner", children: g.scannerVersion ?? "scanner non renseigné" }),
                  /* @__PURE__ */ u.jsx("span", { className: "scan-row-date", children: Dp(g.scanDate) })
                ] }),
                /* @__PURE__ */ u.jsxs("span", { className: `scan-badge scan-badge--${c}`, children: [
                  c === "ok" && /* @__PURE__ */ u.jsx(El, { size: 12, "aria-hidden": "true" }),
                  c === "danger" && /* @__PURE__ */ u.jsx(xn, { size: 12, "aria-hidden": "true" }),
                  Rp[g.status] ?? g.status
                ] }),
                /* @__PURE__ */ u.jsx("span", { className: "scan-row-check", "aria-hidden": "true", children: d && /* @__PURE__ */ u.jsx(El, { size: 14 }) })
              ]
            },
            g.scanId
          );
        })
      }
    )
  ] });
}
function Mp({
  scans: e,
  scansLoading: t,
  scansError: n,
  scanId: r,
  running: l,
  ready: i,
  pdfState: s,
  onRefreshScans: o,
  onScanChange: a,
  onAnalyze: f,
  onPdfAction: y
}) {
  const h = !l && r.trim().length > 0, m = s === "generating" ? "Génération du PDF…" : s === "ready" ? "Télécharger le PDF" : "Générer le PDF";
  return /* @__PURE__ */ u.jsx("section", { className: "panel controls", "aria-label": "Commandes d'analyse", children: /* @__PURE__ */ u.jsxs("div", { className: "controls-grid", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "field", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "field-head", children: [
        /* @__PURE__ */ u.jsx("span", { className: "kicker", id: "scan-picker-label", children: "Scan à analyser" }),
        /* @__PURE__ */ u.jsx("span", { className: "field-current", "aria-hidden": "true", children: r ? `> ${r}` : "> aucun scan choisi" })
      ] }),
      /* @__PURE__ */ u.jsx(
        Fc,
        {
          scans: e,
          loading: t,
          error: n,
          selectedId: r || null,
          disabled: l,
          onSelect: a,
          onRefresh: o,
          labelledBy: "scan-picker-label"
        }
      ),
      /* @__PURE__ */ u.jsx("p", { className: "hint", children: l ? "Analyse en cours — le sélecteur est verrouillé" : "Choisissez un scan du module scan, puis lancez l’analyse" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "controls-actions", children: [
      /* @__PURE__ */ u.jsxs("button", { className: "btn btn-primary", onClick: f, disabled: !h, children: [
        /* @__PURE__ */ u.jsx(Mc, { size: 15 }),
        l ? "Analyse en cours…" : "Lancer l’analyse"
      ] }),
      i && /* @__PURE__ */ u.jsxs(
        "button",
        {
          className: "btn btn-ghost",
          onClick: y,
          disabled: s === "generating",
          children: [
            /* @__PURE__ */ u.jsx(Oc, { size: 15 }),
            m
          ]
        }
      )
    ] })
  ] }) });
}
function Op({ scanId: e, onAnalyze: t }) {
  return /* @__PURE__ */ u.jsxs("section", { className: "panel empty", "aria-label": "Prêt à analyser", children: [
    /* @__PURE__ */ u.jsxs("div", { className: "window-bar", "aria-hidden": "true", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "window-dots", children: [
        /* @__PURE__ */ u.jsx("i", {}),
        /* @__PURE__ */ u.jsx("i", {}),
        /* @__PURE__ */ u.jsx("i", {})
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "window-title", children: [
        /* @__PURE__ */ u.jsx(zp, { size: 13 }),
        "devguard — analysis"
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "terminal-body", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "term-line", children: [
        /* @__PURE__ */ u.jsx("span", { className: "prompt", children: "$" }),
        " devguard analyze ",
        /* @__PURE__ */ u.jsx("span", { className: "flag", children: "--scan" }),
        " ",
        /* @__PURE__ */ u.jsx("span", { className: "value", children: e || "scan-001" })
      ] }),
      /* @__PURE__ */ u.jsxs("p", { className: "term-line term-muted", children: [
        /* @__PURE__ */ u.jsx("span", { className: "comment", children: "#" }),
        " Le scanner détecte, l'IA explique."
      ] }),
      /* @__PURE__ */ u.jsxs("p", { className: "term-line", children: [
        /* @__PURE__ */ u.jsx("span", { className: "prompt", children: "$" }),
        " ",
        /* @__PURE__ */ u.jsx("span", { className: "cursor", "aria-hidden": "true" })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "empty-copy", children: [
        /* @__PURE__ */ u.jsx("h2", { children: "Prêt à analyser" }),
        /* @__PURE__ */ u.jsxs("p", { children: [
          "Entrez un ",
          /* @__PURE__ */ u.jsx("strong", { children: "Scan ID" }),
          " puis lancez l'analyse. Le module scan fournit les findings, l'IA produit ",
          /* @__PURE__ */ u.jsx("em", { children: "explication" }),
          ", ",
          /* @__PURE__ */ u.jsx("em", { children: "impact" }),
          " et",
          " ",
          /* @__PURE__ */ u.jsx("em", { children: "recommandation" }),
          " — le tout réuni dans un rapport consultable et exportable en PDF."
        ] }),
        /* @__PURE__ */ u.jsxs("button", { className: "btn btn-primary", onClick: t, children: [
          /* @__PURE__ */ u.jsx(Mc, { size: 15 }),
          "Lancer l’analyse"
        ] })
      ] })
    ] })
  ] });
}
const jl = {
  PENDING: "En attente",
  IN_PROGRESS: "En cours",
  COMPLETED: "Terminé",
  PARTIAL: "Partiel",
  FAILED: "Échec"
}, Ap = ["Requête", "Scan & findings", "Analyse IA", "Rapport"];
function Fp({ status: e, step: t, elapsed: n }) {
  const r = String(Math.floor(n / 60)).padStart(2, "0"), l = String(n % 60).padStart(2, "0");
  return /* @__PURE__ */ u.jsxs("section", { className: "panel progress-card scanlines", "aria-busy": "true", "aria-label": "Progression de l'analyse", children: [
    /* @__PURE__ */ u.jsx("div", { className: "scan-beam", "aria-hidden": "true" }),
    /* @__PURE__ */ u.jsx("ol", { className: "steps", children: Ap.map((i, s) => {
      const o = s < t ? "done" : s === t ? "active" : "todo";
      return /* @__PURE__ */ u.jsxs("li", { className: `step step--${o}`, "aria-current": o === "active" ? "step" : void 0, children: [
        /* @__PURE__ */ u.jsx("span", { className: "step-dot", children: o === "done" ? /* @__PURE__ */ u.jsx(El, { size: 13 }) : s + 1 }),
        /* @__PURE__ */ u.jsx("span", { className: "step-label", children: i })
      ] }, i);
    }) }),
    /* @__PURE__ */ u.jsxs("div", { className: "progress-foot", children: [
      /* @__PURE__ */ u.jsxs("p", { className: "progress-status", role: "status", children: [
        /* @__PURE__ */ u.jsx("span", { className: "led led--live", "aria-hidden": "true" }),
        jl[e ?? ""] ?? e ?? "Démarrage…"
      ] }),
      /* @__PURE__ */ u.jsxs("p", { className: "progress-timer", children: [
        /* @__PURE__ */ u.jsx("span", { className: "kicker", children: "Temps" }),
        /* @__PURE__ */ u.jsxs("span", { className: "timer-value", children: [
          r,
          ":",
          l
        ] })
      ] })
    ] })
  ] });
}
function $p() {
  return /* @__PURE__ */ u.jsxs("section", { className: "panel report", "aria-busy": "true", "aria-label": "Chargement du rapport", children: [
    /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-title" }),
    /* @__PURE__ */ u.jsxs("div", { className: "skeleton-row", children: [
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-chip" }),
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-chip" }),
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-chip" })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "skeleton-row", children: [
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-stat" }),
      /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-stat" })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-block" }),
    /* @__PURE__ */ u.jsx("div", { className: "skeleton skeleton-block" }),
    /* @__PURE__ */ u.jsx("p", { className: "skeleton-caption", children: "Récupération du rapport…" })
  ] });
}
const Up = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low"
};
function Vp(e) {
  return /^https?:\/\//i.test(e);
}
function Bp({ vuln: e, index: t }) {
  const n = Up[e.severity] ?? "low", r = Math.min(t, 11);
  return /* @__PURE__ */ u.jsxs(
    "article",
    {
      className: `vuln sev-${n}`,
      style: { "--i": r },
      "aria-label": `${e.severity} ${e.cveId}`,
      children: [
        /* @__PURE__ */ u.jsxs("header", { className: "vuln-head", children: [
          /* @__PURE__ */ u.jsxs("span", { className: "vuln-index", "aria-hidden": "true", children: [
            "#",
            String(t + 1).padStart(2, "0")
          ] }),
          /* @__PURE__ */ u.jsx("span", { className: "sev-chip", children: e.severity }),
          /* @__PURE__ */ u.jsx("h3", { className: "vuln-cve", children: e.cveId }),
          e.packageName && /* @__PURE__ */ u.jsxs("p", { className: "vuln-pkg", children: [
            /* @__PURE__ */ u.jsx("code", { children: e.packageName }),
            e.installedVersion && /* @__PURE__ */ u.jsx("span", { className: "ver", children: e.installedVersion }),
            e.fixedVersion && /* @__PURE__ */ u.jsxs("span", { className: "fix", children: [
              /* @__PURE__ */ u.jsx("span", { "aria-hidden": "true", children: "→" }),
              " correctif ",
              e.fixedVersion
            ] })
          ] })
        ] }),
        e.scannerDescription && /* @__PURE__ */ u.jsxs("div", { className: "scanner-block", children: [
          /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
            /* @__PURE__ */ u.jsx(os, { size: 12 }),
            "Scanner"
          ] }),
          /* @__PURE__ */ u.jsx("p", { children: e.scannerDescription })
        ] }),
        e.aiGenerated ? /* @__PURE__ */ u.jsxs("div", { className: "ai-block", children: [
          /* @__PURE__ */ u.jsxs("div", { className: "ai-head", children: [
            /* @__PURE__ */ u.jsx("span", { className: "ai-badge", children: "[IA]" }),
            /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
              /* @__PURE__ */ u.jsx(Ac, { size: 12 }),
              "Interprétation générée"
            ] })
          ] }),
          /* @__PURE__ */ u.jsxs("div", { className: "ai-body", children: [
            /* @__PURE__ */ u.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ u.jsx("span", { className: "ai-label", children: "Explication" }),
              /* @__PURE__ */ u.jsx("span", { className: "ai-text", children: e.explanation ?? "—" })
            ] }),
            e.impact && /* @__PURE__ */ u.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ u.jsx("span", { className: "ai-label", children: "Impact" }),
              /* @__PURE__ */ u.jsx("span", { className: "ai-text", children: e.impact })
            ] }),
            e.recommendation && /* @__PURE__ */ u.jsxs("p", { className: "ai-item", children: [
              /* @__PURE__ */ u.jsx("span", { className: "ai-label", children: "Recommandation" }),
              /* @__PURE__ */ u.jsx("span", { className: "ai-text", children: e.recommendation })
            ] })
          ] }),
          !e.contextSufficient && /* @__PURE__ */ u.jsxs("p", { className: "warn-line", role: "note", children: [
            /* @__PURE__ */ u.jsx(xn, { size: 14 }),
            "Contexte insuffisant pour une analyse complète."
          ] }),
          e.sources.length > 0 && /* @__PURE__ */ u.jsxs("div", { className: "sources", children: [
            /* @__PURE__ */ u.jsx("span", { className: "kicker", children: "Sources" }),
            /* @__PURE__ */ u.jsx("ul", { children: e.sources.map((l) => /* @__PURE__ */ u.jsx("li", { children: Vp(l) ? /* @__PURE__ */ u.jsx("a", { href: l, target: "_blank", rel: "noreferrer noopener", children: l }) : /* @__PURE__ */ u.jsx("span", { children: l }) }, l)) })
          ] })
        ] }) : /* @__PURE__ */ u.jsxs("div", { className: "ai-block ai-missing", children: [
          /* @__PURE__ */ u.jsx("span", { className: "ai-badge ai-badge--off", children: "[IA]" }),
          /* @__PURE__ */ u.jsx("p", { children: "Analyse IA indisponible pour cette vulnérabilité." })
        ] })
      ]
    }
  );
}
const Hp = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"], $r = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
function Wp({ report: e, pdfState: t, onPdfAction: n, onOpenScan: r }) {
  const [l, i] = T.useState("ALL"), s = e.vulnerabilities.reduce(
    (v, g) => (v[g.severity] = (v[g.severity] ?? 0) + 1, v),
    {}
  ), o = e.vulnerabilities.length, a = e.vulnerabilities.filter((v) => v.aiGenerated).length, f = e.vulnerabilities.filter((v) => v.fixedVersion).length, y = o > 0 ? Math.round(a / o * 100) : 0, h = l === "ALL" ? e.vulnerabilities : e.vulnerabilities.filter((v) => v.severity === l), m = jl[e.status] ?? e.status, k = t === "generating" ? "Génération…" : t === "ready" ? "Télécharger le PDF" : "Générer le PDF";
  return /* @__PURE__ */ u.jsxs("section", { className: "panel report", "aria-label": `Rapport ${e.scanId}`, children: [
    /* @__PURE__ */ u.jsxs("header", { className: "report-head", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "report-title", children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ u.jsx(El, { size: 12 }),
          " Rapport d'analyse"
        ] }),
        /* @__PURE__ */ u.jsxs("div", { className: "report-title-row", children: [
          /* @__PURE__ */ u.jsx("h2", { children: e.scanId }),
          /* @__PURE__ */ u.jsx("span", { className: `badge badge--${e.status.toLowerCase()}`, children: m })
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "report-actions", children: [
        r && /* @__PURE__ */ u.jsxs("button", { className: "btn btn-ghost btn-sm", onClick: r, children: [
          /* @__PURE__ */ u.jsx(os, { size: 14 }),
          "Voir le résultat brut"
        ] }),
        /* @__PURE__ */ u.jsxs(
          "button",
          {
            className: "btn btn-ghost btn-sm",
            onClick: n,
            disabled: t === "generating",
            children: [
              /* @__PURE__ */ u.jsx(Oc, { size: 14 }),
              k
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ u.jsxs("ul", { className: "meta", children: [
      /* @__PURE__ */ u.jsxs("li", { children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ u.jsx(Pp, { size: 12 }),
          " Image"
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "meta-value", children: e.image ?? "N/A" })
      ] }),
      /* @__PURE__ */ u.jsxs("li", { children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ u.jsx(os, { size: 12 }),
          " Scanner"
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "meta-value", children: e.scannerVersion ?? "N/A" })
      ] }),
      /* @__PURE__ */ u.jsxs("li", { children: [
        /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
          /* @__PURE__ */ u.jsx(_p, { size: 12 }),
          " Date du scan"
        ] }),
        /* @__PURE__ */ u.jsx("span", { className: "meta-value", children: e.scanDate ?? "N/A" })
      ] })
    ] }),
    e.errorMessage && /* @__PURE__ */ u.jsxs("p", { className: "alert-line", role: "status", children: [
      /* @__PURE__ */ u.jsx(xn, { size: 14 }),
      e.errorMessage
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "stats", children: [
      /* @__PURE__ */ u.jsxs("div", { className: "stat", children: [
        /* @__PURE__ */ u.jsx("strong", { className: "stat-num", children: o }),
        /* @__PURE__ */ u.jsx("span", { className: "stat-label", children: "Vulnérabilités" })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "stat stat--ai", children: [
        /* @__PURE__ */ u.jsxs("strong", { className: "stat-num", children: [
          a,
          /* @__PURE__ */ u.jsxs("span", { className: "stat-den", children: [
            "/",
            o
          ] })
        ] }),
        /* @__PURE__ */ u.jsxs("span", { className: "stat-label", children: [
          "Analyse IA · ",
          y,
          "%"
        ] })
      ] }),
      /* @__PURE__ */ u.jsxs("div", { className: "stat stat--fix", children: [
        /* @__PURE__ */ u.jsx("strong", { className: "stat-num", children: f }),
        /* @__PURE__ */ u.jsx("span", { className: "stat-label", children: "Correctifs dispo." })
      ] }),
      $r.map(
        (v) => s[v] ? /* @__PURE__ */ u.jsxs("div", { className: `stat stat-sev sev-${v.toLowerCase()}`, children: [
          /* @__PURE__ */ u.jsx("strong", { className: "stat-num", children: s[v] }),
          /* @__PURE__ */ u.jsx("span", { className: "stat-label", children: v })
        ] }, v) : null
      )
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "sev-bar-block", children: [
      /* @__PURE__ */ u.jsx(
        "div",
        {
          className: "sev-bar",
          role: "img",
          "aria-label": `Répartition : ${$r.map(
            (v) => `${v} ${s[v] ?? 0}`
          ).join(", ")}`,
          children: $r.map(
            (v) => s[v] ? /* @__PURE__ */ u.jsx(
              "span",
              {
                className: `sev-seg sev-${v.toLowerCase()}`,
                style: { flexBasis: `${(s[v] / o * 100).toFixed(1)}%` },
                children: s[v]
              },
              v
            ) : null
          )
        }
      ),
      /* @__PURE__ */ u.jsx("ul", { className: "sev-legend", children: $r.map(
        (v) => s[v] ? /* @__PURE__ */ u.jsxs("li", { className: `sev-${v.toLowerCase()}`, children: [
          /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true" }),
          v,
          /* @__PURE__ */ u.jsxs("span", { className: "legend-count", children: [
            s[v],
            " · ",
            Math.round(s[v] / o * 100),
            "%"
          ] })
        ] }, v) : null
      ) })
    ] }),
    /* @__PURE__ */ u.jsxs("div", { className: "legend-line", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "legend-scanner", children: [
        /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true" }),
        " Données du scanner"
      ] }),
      /* @__PURE__ */ u.jsxs("span", { className: "legend-ai", children: [
        /* @__PURE__ */ u.jsx("i", { "aria-hidden": "true" }),
        " Interprétation IA (générée)"
      ] })
    ] }),
    /* @__PURE__ */ u.jsx("div", { className: "filters", role: "group", "aria-label": "Filtrer par sévérité", children: Hp.map((v) => {
      const g = l === v, z = v === "ALL" ? o : s[v] ?? 0;
      return /* @__PURE__ */ u.jsxs(
        "button",
        {
          className: `chip ${v !== "ALL" ? `sev-${v.toLowerCase()}` : ""} ${g ? "chip-on" : ""}`,
          onClick: () => i(v),
          disabled: v !== "ALL" && z === 0,
          "aria-pressed": g,
          children: [
            v === "ALL" ? "Toutes" : v,
            /* @__PURE__ */ u.jsx("span", { className: "chip-count", children: z })
          ]
        },
        v
      );
    }) }),
    /* @__PURE__ */ u.jsx("p", { className: "result-count", role: "status", children: h.length === 0 ? "Aucune vulnérabilité pour ce filtre." : `${h.length} vulnérabilité${h.length > 1 ? "s" : ""} affichée${h.length > 1 ? "s" : ""}${l !== "ALL" ? ` sur ${o}` : ""}` }),
    /* @__PURE__ */ u.jsx("div", { className: "vuln-list", children: h.map((v, g) => /* @__PURE__ */ u.jsx(Bp, { vuln: v, index: g }, `${v.cveId}-${v.packageName ?? ""}`)) })
  ] });
}
const gu = /* @__PURE__ */ new Set(["COMPLETED", "PARTIAL", "FAILED"]), xu = {
  idle: "En veille",
  starting: "Requête…",
  analyzing: "Analyse en cours",
  ready: "Rapport prêt",
  error: "Erreur"
};
function Qp(e) {
  const { runId: t, apiBase: n, authToken: r, embedded: l, autoLoad: i, onOpenScan: s, onReportReady: o, onBackToProjects: a } = e, [f, y] = T.useState(t ?? ""), [h, m] = T.useState([]), [k, v] = T.useState(!0), [g, z] = T.useState(null), [d, c] = T.useState("idle"), [p, x] = T.useState(null), [S, j] = T.useState(null), [C, _] = T.useState(null), [$, R] = T.useState("idle"), [ye, Xe] = T.useState(0), [st, ot] = T.useState(0), Zt = T.useRef(null), ut = T.useRef(null), at = T.useRef(void 0), N = T.useRef(!1), P = T.useRef(null), I = T.useRef(!1);
  T.useEffect(() => {
    at.current = e.onUnauthorized;
  }), T.useEffect(() => {
    hp({
      base: n ?? "",
      token: r ?? "",
      onUnauthorized: () => {
        var L;
        return (L = at.current) == null ? void 0 : L.call(at);
      }
    });
  }, [n, r]);
  const A = T.useCallback(async () => {
    v(!0), z(null);
    try {
      m(await vp());
    } catch (L) {
      z(L instanceof Error ? L.message : String(L));
    } finally {
      v(!1);
    }
  }, []);
  T.useEffect(() => {
    A();
  }, [A, r]);
  const B = () => {
    Zt.current && (clearInterval(Zt.current), Zt.current = null);
  }, Ve = () => {
    ut.current && (clearInterval(ut.current), ut.current = null);
  }, Te = (L) => L instanceof wr ? (N.current = !0, !0) : !1, Rt = (L) => {
    Te(L), _(L instanceof Error ? L.message : String(L)), c("error");
  }, Re = (L) => {
    B(), Ve(), y(L), c("idle"), x(null), j(null), _(null), R("idle"), Xe(0), ot(0), P.current = null, N.current = !1;
  }, It = (L) => {
    d === "starting" || d === "analyzing" || (Re(L.scanId), P.current = L.scanId);
  }, no = T.useRef(t);
  T.useEffect(() => {
    no.current !== t && (no.current = t, Re(t ?? ""));
  }, [t]), T.useEffect(
    () => () => {
      B(), Ve();
    },
    []
  );
  const ro = (L) => {
    let oe = 0;
    R("generating");
    const ct = setInterval(async () => {
      oe += 1;
      try {
        await kp(L) && (clearInterval(ct), R("ready"));
      } catch {
      }
      oe > 30 && (clearInterval(ct), R((qt) => qt === "ready" ? qt : "idle"));
    }, 1e3);
  }, $c = T.useCallback(
    async (L) => {
      B(), Ve(), ot(3);
      try {
        const oe = await gp(L);
        j(oe), c("ready"), oe && (o == null || o(L)), await yu(L), ro(L);
      } catch (oe) {
        Rt(oe);
      }
    },
    [o]
  ), Jt = async (L) => {
    const oe = (L ?? f).trim();
    if (oe) {
      B(), Ve(), j(null), _(null), x(null), R("idle"), Xe(0), ot(1), c("starting");
      try {
        const ct = await mp(oe);
        x(ct.status), c("analyzing");
        const qt = Date.now();
        ut.current = setInterval(() => {
          Xe(Math.floor((Date.now() - qt) / 1e3));
        }, 1e3), Zt.current = setInterval(async () => {
          try {
            const Ee = await yp(oe);
            if (!Ee) return;
            x(Ee.status), (Ee.status === "IN_PROGRESS" || Ee.status === "PENDING") && ot(2), gu.has(Ee.status) && await $c(oe);
          } catch (Ee) {
            B(), Ve(), Rt(Ee);
          }
        }, 1e3);
      } catch (ct) {
        Rt(ct);
      }
    }
  };
  T.useEffect(() => {
    if (!i) return;
    const L = (t ?? "").trim();
    !L || P.current === L || d !== "idle" || p !== null || f.trim() === L && (P.current = L, Jt(L));
  }, [i, t, d, p, f]), T.useEffect(() => {
    t || I.current || f || d !== "idle" || p !== null || k || h.length === 0 || (I.current = !0, (async () => {
      let L = /* @__PURE__ */ new Map();
      try {
        const ft = await xp();
        L = new Map(ft.map((Dt) => [Dt.scanId, Dt.status]));
      } catch {
      }
      const oe = (ft, Dt) => (Dt.scanDate ?? "").localeCompare(ft.scanDate ?? ""), ct = h.filter((ft) => {
        const Dt = L.get(ft.scanId);
        return Dt === "IN_PROGRESS" || Dt === "PENDING";
      }).sort(oe), qt = h.filter((ft) => ft.status === "TERMINATED" && !L.has(ft.scanId)).sort(oe), Ee = ct[0] ?? qt[0];
      Ee && (Re(Ee.scanId), P.current = Ee.scanId, Jt(Ee.scanId));
    })());
  }, [t, f, d, p, h, k]), T.useEffect(() => {
    !N.current || !r || (N.current = !1, _(null), ot(0), c("idle"), f && (P.current = f, Jt()));
  }, [r]);
  const lo = async () => {
    if ($ === "ready") {
      try {
        await wp(f);
      } catch (L) {
        Te(L), _(L instanceof Error ? L.message : String(L));
      }
      return;
    }
    R("generating");
    try {
      await yu(f), ro(f);
    } catch (L) {
      R("idle"), Te(L), _(L instanceof Error ? L.message : String(L));
    }
  }, io = l ? "dg-ai-page dg-ai-page--embed" : "dg-ai-page";
  if (!!!(f && f.trim()))
    return /* @__PURE__ */ u.jsx("div", { className: io, children: /* @__PURE__ */ u.jsx("div", { className: "app", children: /* @__PURE__ */ u.jsx("main", { className: "container", children: /* @__PURE__ */ u.jsxs("div", { className: "no-scan", children: [
      /* @__PURE__ */ u.jsxs("span", { className: "kicker", children: [
        /* @__PURE__ */ u.jsx(jp, { size: 14 }),
        "Module IA"
      ] }),
      /* @__PURE__ */ u.jsx("h1", { className: "no-scan-title", id: "hero-scan-picker-label", children: "Choisissez une analyse à expliquer" }),
      /* @__PURE__ */ u.jsx("p", { className: "no-scan-text", children: "La liste ci-dessous provient directement du module scan : image, scanner et statut de chaque scan. Choisissez-en un, puis lancez l'analyse IA pour obtenir les explications, les impacts et les correctifs." }),
      /* @__PURE__ */ u.jsx("div", { className: "no-scan-picker", children: /* @__PURE__ */ u.jsx(
        Fc,
        {
          scans: h,
          loading: k,
          error: g,
          selectedId: null,
          onSelect: It,
          onRefresh: () => void A(),
          labelledBy: "hero-scan-picker-label"
        }
      ) }),
      a && /* @__PURE__ */ u.jsx("button", { className: "btn btn-ghost btn-sm", onClick: () => a(), children: "Retour aux projets" })
    ] }) }) }) });
  const Tn = d === "starting" || d === "analyzing", Uc = Tn && p !== null && gu.has(p) && S === null && st >= 3, so = d === "analyzing" ? jl[p ?? ""] ?? xu[d] : xu[d];
  return /* @__PURE__ */ u.jsx("div", { className: io, children: /* @__PURE__ */ u.jsx("div", { className: "app", children: /* @__PURE__ */ u.jsxs("main", { className: "container", children: [
    /* @__PURE__ */ u.jsx("div", { className: "page-status", children: /* @__PURE__ */ u.jsxs(
      "span",
      {
        className: `phase-pill phase--${d}`,
        role: "status",
        "aria-live": "polite",
        "aria-label": `État : ${so}`,
        children: [
          /* @__PURE__ */ u.jsx("span", { className: `led ${Tn ? "led--live" : ""}`, "aria-hidden": "true" }),
          /* @__PURE__ */ u.jsx("span", { "aria-hidden": "true", children: so })
        ]
      }
    ) }),
    /* @__PURE__ */ u.jsx(
      Mp,
      {
        scans: h,
        scansLoading: k,
        scansError: g,
        scanId: f,
        running: Tn,
        ready: d === "ready",
        pdfState: $,
        onRefreshScans: () => void A(),
        onScanChange: It,
        onAnalyze: () => void Jt(),
        onPdfAction: () => void lo()
      }
    ),
    Tn && /* @__PURE__ */ u.jsx(Fp, { status: p, step: st, elapsed: ye }),
    p && !Tn && !S && !C && /* @__PURE__ */ u.jsxs("div", { className: `status-line status--${p.toLowerCase()}`, role: "status", children: [
      /* @__PURE__ */ u.jsx("span", { className: "led", "aria-hidden": "true" }),
      "Statut : ",
      /* @__PURE__ */ u.jsx("strong", { children: jl[p] ?? p })
    ] }),
    C && /* @__PURE__ */ u.jsxs("div", { className: "alert-panel", role: "alert", children: [
      /* @__PURE__ */ u.jsx(xn, { size: 16 }),
      /* @__PURE__ */ u.jsxs("div", { className: "alert-body", children: [
        /* @__PURE__ */ u.jsx("strong", { children: "Erreur" }),
        /* @__PURE__ */ u.jsx("p", { children: C })
      ] }),
      /* @__PURE__ */ u.jsx("button", { className: "btn btn-danger btn-sm", onClick: () => void Jt(), children: "Réessayer" })
    ] }),
    d === "idle" && /* @__PURE__ */ u.jsx(Op, { scanId: f, onAnalyze: () => void Jt() }),
    Uc && /* @__PURE__ */ u.jsx($p, {}),
    S && /* @__PURE__ */ u.jsx(
      Wp,
      {
        report: S,
        pdfState: $,
        onPdfAction: () => void lo(),
        onOpenScan: s ? () => s(f) : void 0
      }
    ),
    S && /* @__PURE__ */ u.jsx(Tp, { scanId: f })
  ] }) }) });
}
const Yp = [
  "openScan",
  "reportReady",
  "backToProjects",
  "authRequired"
];
function Ur(e, t, n) {
  e.dispatchEvent(
    new CustomEvent(t, { detail: n, bubbles: !0, composed: !0 })
  );
}
function Gp(e, t) {
  const n = t.onOpenScan, r = t.onReportReady, l = t.onBackToProjects, i = t.onUnauthorized;
  return {
    ...t,
    onOpenScan: (s) => {
      Ur(e, "openScan", { runId: s }), n == null || n(s);
    },
    onReportReady: (s) => {
      Ur(e, "reportReady", { runId: s }), r == null || r(s);
    },
    onBackToProjects: () => {
      Ur(e, "backToProjects", {}), l == null || l();
    },
    onUnauthorized: () => {
      Ur(e, "authRequired", {}), i == null || i();
    }
  };
}
function Xp(e, t = {}) {
  const n = Rc(e);
  let r = { ...t };
  const l = () => {
    n.render(/* @__PURE__ */ u.jsx(Qp, { ...Gp(e, r) }));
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
  Yp as AI_PAGE_EVENTS,
  Xp as mountAiPage
};
