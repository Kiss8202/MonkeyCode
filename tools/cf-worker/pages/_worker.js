// node_modules/js-yaml/dist/js-yaml.mjs
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var jsYaml = {};
var loader = {};
var common = {};
var hasRequiredCommon;
function requireCommon() {
  if (hasRequiredCommon) return common;
  hasRequiredCommon = 1;
  function isNothing(subject) {
    return typeof subject === "undefined" || subject === null;
  }
  function isObject(subject) {
    return typeof subject === "object" && subject !== null;
  }
  function toArray(sequence) {
    if (Array.isArray(sequence)) return sequence;
    else if (isNothing(sequence)) return [];
    return [sequence];
  }
  function extend(target, source) {
    if (source) {
      const sourceKeys = Object.keys(source);
      for (let index = 0, length = sourceKeys.length; index < length; index += 1) {
        const key = sourceKeys[index];
        target[key] = source[key];
      }
    }
    return target;
  }
  function repeat(string, count) {
    let result = "";
    for (let cycle = 0; cycle < count; cycle += 1) {
      result += string;
    }
    return result;
  }
  function isNegativeZero(number) {
    return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
  }
  common.isNothing = isNothing;
  common.isObject = isObject;
  common.toArray = toArray;
  common.repeat = repeat;
  common.isNegativeZero = isNegativeZero;
  common.extend = extend;
  return common;
}
var exception;
var hasRequiredException;
function requireException() {
  if (hasRequiredException) return exception;
  hasRequiredException = 1;
  function formatError(exception2, compact) {
    let where = "";
    const message = exception2.reason || "(unknown reason)";
    if (!exception2.mark) return message;
    if (exception2.mark.name) {
      where += 'in "' + exception2.mark.name + '" ';
    }
    where += "(" + (exception2.mark.line + 1) + ":" + (exception2.mark.column + 1) + ")";
    if (!compact && exception2.mark.snippet) {
      where += "\n\n" + exception2.mark.snippet;
    }
    return message + " " + where;
  }
  function YAMLException2(reason, mark) {
    Error.call(this);
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error().stack || "";
    }
  }
  YAMLException2.prototype = Object.create(Error.prototype);
  YAMLException2.prototype.constructor = YAMLException2;
  YAMLException2.prototype.toString = function toString(compact) {
    return this.name + ": " + formatError(this, compact);
  };
  exception = YAMLException2;
  return exception;
}
var snippet;
var hasRequiredSnippet;
function requireSnippet() {
  if (hasRequiredSnippet) return snippet;
  hasRequiredSnippet = 1;
  const common2 = requireCommon();
  function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
    let head = "";
    let tail = "";
    const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
    if (position - lineStart > maxHalfLength) {
      head = " ... ";
      lineStart = position - maxHalfLength + head.length;
    }
    if (lineEnd - position > maxHalfLength) {
      tail = " ...";
      lineEnd = position + maxHalfLength - tail.length;
    }
    return {
      str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
      pos: position - lineStart + head.length
      // relative position
    };
  }
  function padStart(string, max) {
    return common2.repeat(" ", max - string.length) + string;
  }
  function makeSnippet(mark, options) {
    options = Object.create(options || null);
    if (!mark.buffer) return null;
    if (!options.maxLength) options.maxLength = 79;
    if (typeof options.indent !== "number") options.indent = 1;
    if (typeof options.linesBefore !== "number") options.linesBefore = 3;
    if (typeof options.linesAfter !== "number") options.linesAfter = 2;
    const re = /\r?\n|\r|\0/g;
    const lineStarts = [0];
    const lineEnds = [];
    let match;
    let foundLineNo = -1;
    while (match = re.exec(mark.buffer)) {
      lineEnds.push(match.index);
      lineStarts.push(match.index + match[0].length);
      if (mark.position <= match.index && foundLineNo < 0) {
        foundLineNo = lineStarts.length - 2;
      }
    }
    if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
    let result = "";
    const lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
    const maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
    for (let i = 1; i <= options.linesBefore; i++) {
      if (foundLineNo - i < 0) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo - i],
        lineEnds[foundLineNo - i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]),
        maxLineLength
      );
      result = common2.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line2.str + "\n" + result;
    }
    const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
    result += common2.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + "\n";
    result += common2.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^\n";
    for (let i = 1; i <= options.linesAfter; i++) {
      if (foundLineNo + i >= lineEnds.length) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo + i],
        lineEnds[foundLineNo + i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]),
        maxLineLength
      );
      result += common2.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line2.str + "\n";
    }
    return result.replace(/\n$/, "");
  }
  snippet = makeSnippet;
  return snippet;
}
var type;
var hasRequiredType;
function requireType() {
  if (hasRequiredType) return type;
  hasRequiredType = 1;
  const YAMLException2 = requireException();
  const TYPE_CONSTRUCTOR_OPTIONS = [
    "kind",
    "multi",
    "resolve",
    "construct",
    "instanceOf",
    "predicate",
    "represent",
    "representName",
    "defaultStyle",
    "styleAliases"
  ];
  const YAML_NODE_KINDS = [
    "scalar",
    "sequence",
    "mapping"
  ];
  function compileStyleAliases(map2) {
    const result = {};
    if (map2 !== null) {
      Object.keys(map2).forEach(function(style) {
        map2[style].forEach(function(alias) {
          result[String(alias)] = style;
        });
      });
    }
    return result;
  }
  function Type2(tag, options) {
    options = options || {};
    Object.keys(options).forEach(function(name) {
      if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name) === -1) {
        throw new YAMLException2('Unknown option "' + name + '" is met in definition of "' + tag + '" YAML type.');
      }
    });
    this.options = options;
    this.tag = tag;
    this.kind = options["kind"] || null;
    this.resolve = options["resolve"] || function() {
      return true;
    };
    this.construct = options["construct"] || function(data) {
      return data;
    };
    this.instanceOf = options["instanceOf"] || null;
    this.predicate = options["predicate"] || null;
    this.represent = options["represent"] || null;
    this.representName = options["representName"] || null;
    this.defaultStyle = options["defaultStyle"] || null;
    this.multi = options["multi"] || false;
    this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
    if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
      throw new YAMLException2('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
    }
  }
  type = Type2;
  return type;
}
var schema;
var hasRequiredSchema;
function requireSchema() {
  if (hasRequiredSchema) return schema;
  hasRequiredSchema = 1;
  const YAMLException2 = requireException();
  const Type2 = requireType();
  function compileList(schema2, name) {
    const result = [];
    schema2[name].forEach(function(currentType) {
      let newIndex = result.length;
      result.forEach(function(previousType, previousIndex) {
        if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
          newIndex = previousIndex;
        }
      });
      result[newIndex] = currentType;
    });
    return result;
  }
  function compileMap() {
    const result = {
      scalar: {},
      sequence: {},
      mapping: {},
      fallback: {},
      multi: {
        scalar: [],
        sequence: [],
        mapping: [],
        fallback: []
      }
    };
    function collectType(type2) {
      if (type2.multi) {
        result.multi[type2.kind].push(type2);
        result.multi["fallback"].push(type2);
      } else {
        result[type2.kind][type2.tag] = result["fallback"][type2.tag] = type2;
      }
    }
    for (let index = 0, length = arguments.length; index < length; index += 1) {
      arguments[index].forEach(collectType);
    }
    return result;
  }
  function Schema2(definition) {
    return this.extend(definition);
  }
  Schema2.prototype.extend = function extend(definition) {
    let implicit = [];
    let explicit = [];
    if (definition instanceof Type2) {
      explicit.push(definition);
    } else if (Array.isArray(definition)) {
      explicit = explicit.concat(definition);
    } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
      if (definition.implicit) implicit = implicit.concat(definition.implicit);
      if (definition.explicit) explicit = explicit.concat(definition.explicit);
    } else {
      throw new YAMLException2("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
    }
    implicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
      if (type2.loadKind && type2.loadKind !== "scalar") {
        throw new YAMLException2("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
      }
      if (type2.multi) {
        throw new YAMLException2("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
      }
    });
    explicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
    });
    const result = Object.create(Schema2.prototype);
    result.implicit = (this.implicit || []).concat(implicit);
    result.explicit = (this.explicit || []).concat(explicit);
    result.compiledImplicit = compileList(result, "implicit");
    result.compiledExplicit = compileList(result, "explicit");
    result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
    return result;
  };
  schema = Schema2;
  return schema;
}
var str;
var hasRequiredStr;
function requireStr() {
  if (hasRequiredStr) return str;
  hasRequiredStr = 1;
  const Type2 = requireType();
  str = new Type2("tag:yaml.org,2002:str", {
    kind: "scalar",
    construct: function(data) {
      return data !== null ? data : "";
    }
  });
  return str;
}
var seq;
var hasRequiredSeq;
function requireSeq() {
  if (hasRequiredSeq) return seq;
  hasRequiredSeq = 1;
  const Type2 = requireType();
  seq = new Type2("tag:yaml.org,2002:seq", {
    kind: "sequence",
    construct: function(data) {
      return data !== null ? data : [];
    }
  });
  return seq;
}
var map;
var hasRequiredMap;
function requireMap() {
  if (hasRequiredMap) return map;
  hasRequiredMap = 1;
  const Type2 = requireType();
  map = new Type2("tag:yaml.org,2002:map", {
    kind: "mapping",
    construct: function(data) {
      return data !== null ? data : {};
    }
  });
  return map;
}
var failsafe;
var hasRequiredFailsafe;
function requireFailsafe() {
  if (hasRequiredFailsafe) return failsafe;
  hasRequiredFailsafe = 1;
  const Schema2 = requireSchema();
  failsafe = new Schema2({
    explicit: [
      requireStr(),
      requireSeq(),
      requireMap()
    ]
  });
  return failsafe;
}
var _null;
var hasRequired_null;
function require_null() {
  if (hasRequired_null) return _null;
  hasRequired_null = 1;
  const Type2 = requireType();
  function resolveYamlNull(data) {
    if (data === null) return true;
    const max = data.length;
    return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
  }
  function constructYamlNull() {
    return null;
  }
  function isNull(object) {
    return object === null;
  }
  _null = new Type2("tag:yaml.org,2002:null", {
    kind: "scalar",
    resolve: resolveYamlNull,
    construct: constructYamlNull,
    predicate: isNull,
    represent: {
      canonical: function() {
        return "~";
      },
      lowercase: function() {
        return "null";
      },
      uppercase: function() {
        return "NULL";
      },
      camelcase: function() {
        return "Null";
      },
      empty: function() {
        return "";
      }
    },
    defaultStyle: "lowercase"
  });
  return _null;
}
var bool;
var hasRequiredBool;
function requireBool() {
  if (hasRequiredBool) return bool;
  hasRequiredBool = 1;
  const Type2 = requireType();
  function resolveYamlBoolean(data) {
    if (data === null) return false;
    const max = data.length;
    return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
  }
  function constructYamlBoolean(data) {
    return data === "true" || data === "True" || data === "TRUE";
  }
  function isBoolean(object) {
    return Object.prototype.toString.call(object) === "[object Boolean]";
  }
  bool = new Type2("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: resolveYamlBoolean,
    construct: constructYamlBoolean,
    predicate: isBoolean,
    represent: {
      lowercase: function(object) {
        return object ? "true" : "false";
      },
      uppercase: function(object) {
        return object ? "TRUE" : "FALSE";
      },
      camelcase: function(object) {
        return object ? "True" : "False";
      }
    },
    defaultStyle: "lowercase"
  });
  return bool;
}
var int;
var hasRequiredInt;
function requireInt() {
  if (hasRequiredInt) return int;
  hasRequiredInt = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  function isHexCode(c) {
    return c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102;
  }
  function isOctCode(c) {
    return c >= 48 && c <= 55;
  }
  function isDecCode(c) {
    return c >= 48 && c <= 57;
  }
  function resolveYamlInteger(data) {
    if (data === null) return false;
    const max = data.length;
    let index = 0;
    let hasDigits = false;
    if (!max) return false;
    let ch = data[index];
    if (ch === "-" || ch === "+") {
      ch = data[++index];
    }
    if (ch === "0") {
      if (index + 1 === max) return true;
      ch = data[++index];
      if (ch === "b") {
        index++;
        for (; index < max; index++) {
          ch = data[index];
          if (ch !== "0" && ch !== "1") return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "x") {
        index++;
        for (; index < max; index++) {
          if (!isHexCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "o") {
        index++;
        for (; index < max; index++) {
          if (!isOctCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
    }
    for (; index < max; index++) {
      if (!isDecCode(data.charCodeAt(index))) {
        return false;
      }
      hasDigits = true;
    }
    if (!hasDigits) return false;
    return isFinite(parseYamlInteger(data));
  }
  function parseYamlInteger(data) {
    let value = data;
    let sign = 1;
    let ch = value[0];
    if (ch === "-" || ch === "+") {
      if (ch === "-") sign = -1;
      value = value.slice(1);
      ch = value[0];
    }
    if (value === "0") return 0;
    if (ch === "0") {
      if (value[1] === "b") return sign * parseInt(value.slice(2), 2);
      if (value[1] === "x") return sign * parseInt(value.slice(2), 16);
      if (value[1] === "o") return sign * parseInt(value.slice(2), 8);
    }
    return sign * parseInt(value, 10);
  }
  function constructYamlInteger(data) {
    return parseYamlInteger(data);
  }
  function isInteger(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common2.isNegativeZero(object));
  }
  int = new Type2("tag:yaml.org,2002:int", {
    kind: "scalar",
    resolve: resolveYamlInteger,
    construct: constructYamlInteger,
    predicate: isInteger,
    represent: {
      binary: function(obj) {
        return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
      },
      octal: function(obj) {
        return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
      },
      decimal: function(obj) {
        return obj.toString(10);
      },
      hexadecimal: function(obj) {
        return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
      }
    },
    defaultStyle: "decimal",
    styleAliases: {
      binary: [2, "bin"],
      octal: [8, "oct"],
      decimal: [10, "dec"],
      hexadecimal: [16, "hex"]
    }
  });
  return int;
}
var float;
var hasRequiredFloat;
function requireFloat() {
  if (hasRequiredFloat) return float;
  hasRequiredFloat = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  const YAML_FLOAT_PATTERN = new RegExp(
    // 2.5e4, 2.5 and integers
    "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  const YAML_FLOAT_SPECIAL_PATTERN = new RegExp(
    "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  function resolveYamlFloat(data) {
    if (data === null) return false;
    if (!YAML_FLOAT_PATTERN.test(data)) {
      return false;
    }
    if (isFinite(parseFloat(data, 10))) {
      return true;
    }
    return YAML_FLOAT_SPECIAL_PATTERN.test(data);
  }
  function constructYamlFloat(data) {
    let value = data.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".indexOf(value[0]) >= 0) {
      value = value.slice(1);
    }
    if (value === ".inf") {
      return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    } else if (value === ".nan") {
      return NaN;
    }
    return sign * parseFloat(value, 10);
  }
  const SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
  function representYamlFloat(object, style) {
    if (isNaN(object)) {
      switch (style) {
        case "lowercase":
          return ".nan";
        case "uppercase":
          return ".NAN";
        case "camelcase":
          return ".NaN";
      }
    } else if (Number.POSITIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return ".inf";
        case "uppercase":
          return ".INF";
        case "camelcase":
          return ".Inf";
      }
    } else if (Number.NEGATIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return "-.inf";
        case "uppercase":
          return "-.INF";
        case "camelcase":
          return "-.Inf";
      }
    } else if (common2.isNegativeZero(object)) {
      return "-0.0";
    }
    const res = object.toString(10);
    return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
  }
  function isFloat(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common2.isNegativeZero(object));
  }
  float = new Type2("tag:yaml.org,2002:float", {
    kind: "scalar",
    resolve: resolveYamlFloat,
    construct: constructYamlFloat,
    predicate: isFloat,
    represent: representYamlFloat,
    defaultStyle: "lowercase"
  });
  return float;
}
var json;
var hasRequiredJson;
function requireJson() {
  if (hasRequiredJson) return json;
  hasRequiredJson = 1;
  json = requireFailsafe().extend({
    implicit: [
      require_null(),
      requireBool(),
      requireInt(),
      requireFloat()
    ]
  });
  return json;
}
var core;
var hasRequiredCore;
function requireCore() {
  if (hasRequiredCore) return core;
  hasRequiredCore = 1;
  core = requireJson();
  return core;
}
var timestamp;
var hasRequiredTimestamp;
function requireTimestamp() {
  if (hasRequiredTimestamp) return timestamp;
  hasRequiredTimestamp = 1;
  const Type2 = requireType();
  const YAML_DATE_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
  );
  const YAML_TIMESTAMP_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
  );
  function resolveYamlTimestamp(data) {
    if (data === null) return false;
    if (YAML_DATE_REGEXP.exec(data) !== null) return true;
    if (YAML_TIMESTAMP_REGEXP.exec(data) !== null) return true;
    return false;
  }
  function constructYamlTimestamp(data) {
    let fraction = 0;
    let delta = null;
    let match = YAML_DATE_REGEXP.exec(data);
    if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(data);
    if (match === null) throw new Error("Date resolve error");
    const year = +match[1];
    const month = +match[2] - 1;
    const day = +match[3];
    if (!match[4]) {
      return new Date(Date.UTC(year, month, day));
    }
    const hour = +match[4];
    const minute = +match[5];
    const second = +match[6];
    if (match[7]) {
      fraction = match[7].slice(0, 3);
      while (fraction.length < 3) {
        fraction += "0";
      }
      fraction = +fraction;
    }
    if (match[9]) {
      const tzHour = +match[10];
      const tzMinute = +(match[11] || 0);
      delta = (tzHour * 60 + tzMinute) * 6e4;
      if (match[9] === "-") delta = -delta;
    }
    const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
    if (delta) date.setTime(date.getTime() - delta);
    return date;
  }
  function representYamlTimestamp(object) {
    return object.toISOString();
  }
  timestamp = new Type2("tag:yaml.org,2002:timestamp", {
    kind: "scalar",
    resolve: resolveYamlTimestamp,
    construct: constructYamlTimestamp,
    instanceOf: Date,
    represent: representYamlTimestamp
  });
  return timestamp;
}
var merge;
var hasRequiredMerge;
function requireMerge() {
  if (hasRequiredMerge) return merge;
  hasRequiredMerge = 1;
  const Type2 = requireType();
  function resolveYamlMerge(data) {
    return data === "<<" || data === null;
  }
  merge = new Type2("tag:yaml.org,2002:merge", {
    kind: "scalar",
    resolve: resolveYamlMerge
  });
  return merge;
}
var binary;
var hasRequiredBinary;
function requireBinary() {
  if (hasRequiredBinary) return binary;
  hasRequiredBinary = 1;
  const Type2 = requireType();
  const BASE64_MAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";
  function resolveYamlBinary(data) {
    if (data === null) return false;
    let bitlen = 0;
    const max = data.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      const code = map2.indexOf(data.charAt(idx));
      if (code > 64) continue;
      if (code < 0) return false;
      bitlen += 6;
    }
    return bitlen % 8 === 0;
  }
  function constructYamlBinary(data) {
    const input = data.replace(/[\r\n=]/g, "");
    const max = input.length;
    const map2 = BASE64_MAP;
    let bits = 0;
    const result = [];
    for (let idx = 0; idx < max; idx++) {
      if (idx % 4 === 0 && idx) {
        result.push(bits >> 16 & 255);
        result.push(bits >> 8 & 255);
        result.push(bits & 255);
      }
      bits = bits << 6 | map2.indexOf(input.charAt(idx));
    }
    const tailbits = max % 4 * 6;
    if (tailbits === 0) {
      result.push(bits >> 16 & 255);
      result.push(bits >> 8 & 255);
      result.push(bits & 255);
    } else if (tailbits === 18) {
      result.push(bits >> 10 & 255);
      result.push(bits >> 2 & 255);
    } else if (tailbits === 12) {
      result.push(bits >> 4 & 255);
    }
    return new Uint8Array(result);
  }
  function representYamlBinary(object) {
    let result = "";
    let bits = 0;
    const max = object.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      if (idx % 3 === 0 && idx) {
        result += map2[bits >> 18 & 63];
        result += map2[bits >> 12 & 63];
        result += map2[bits >> 6 & 63];
        result += map2[bits & 63];
      }
      bits = (bits << 8) + object[idx];
    }
    const tail = max % 3;
    if (tail === 0) {
      result += map2[bits >> 18 & 63];
      result += map2[bits >> 12 & 63];
      result += map2[bits >> 6 & 63];
      result += map2[bits & 63];
    } else if (tail === 2) {
      result += map2[bits >> 10 & 63];
      result += map2[bits >> 4 & 63];
      result += map2[bits << 2 & 63];
      result += map2[64];
    } else if (tail === 1) {
      result += map2[bits >> 2 & 63];
      result += map2[bits << 4 & 63];
      result += map2[64];
      result += map2[64];
    }
    return result;
  }
  function isBinary(obj) {
    return Object.prototype.toString.call(obj) === "[object Uint8Array]";
  }
  binary = new Type2("tag:yaml.org,2002:binary", {
    kind: "scalar",
    resolve: resolveYamlBinary,
    construct: constructYamlBinary,
    predicate: isBinary,
    represent: representYamlBinary
  });
  return binary;
}
var omap;
var hasRequiredOmap;
function requireOmap() {
  if (hasRequiredOmap) return omap;
  hasRequiredOmap = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const _toString = Object.prototype.toString;
  function resolveYamlOmap(data) {
    if (data === null) return true;
    const objectKeys = {};
    const object = data;
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      let pairHasKey = false;
      if (_toString.call(pair) !== "[object Object]") return false;
      let pairKey;
      for (pairKey in pair) {
        if (_hasOwnProperty.call(pair, pairKey)) {
          if (!pairHasKey) pairHasKey = true;
          else return false;
        }
      }
      if (!pairHasKey) return false;
      if (_hasOwnProperty.call(objectKeys, pairKey)) return false;
      Object.defineProperty(objectKeys, pairKey, { value: true });
    }
    return true;
  }
  function constructYamlOmap(data) {
    return data !== null ? data : [];
  }
  omap = new Type2("tag:yaml.org,2002:omap", {
    kind: "sequence",
    resolve: resolveYamlOmap,
    construct: constructYamlOmap
  });
  return omap;
}
var pairs;
var hasRequiredPairs;
function requirePairs() {
  if (hasRequiredPairs) return pairs;
  hasRequiredPairs = 1;
  const Type2 = requireType();
  const _toString = Object.prototype.toString;
  function resolveYamlPairs(data) {
    if (data === null) return true;
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      if (_toString.call(pair) !== "[object Object]") return false;
      const keys = Object.keys(pair);
      if (keys.length !== 1) return false;
      result[index] = [keys[0], pair[keys[0]]];
    }
    return true;
  }
  function constructYamlPairs(data) {
    if (data === null) return [];
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      const keys = Object.keys(pair);
      result[index] = [keys[0], pair[keys[0]]];
    }
    return result;
  }
  pairs = new Type2("tag:yaml.org,2002:pairs", {
    kind: "sequence",
    resolve: resolveYamlPairs,
    construct: constructYamlPairs
  });
  return pairs;
}
var set;
var hasRequiredSet;
function requireSet() {
  if (hasRequiredSet) return set;
  hasRequiredSet = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  function resolveYamlSet(data) {
    if (data === null) return true;
    const object = data;
    for (const key in object) {
      if (_hasOwnProperty.call(object, key)) {
        if (object[key] !== null) return false;
      }
    }
    return true;
  }
  function constructYamlSet(data) {
    return data !== null ? data : {};
  }
  set = new Type2("tag:yaml.org,2002:set", {
    kind: "mapping",
    resolve: resolveYamlSet,
    construct: constructYamlSet
  });
  return set;
}
var _default;
var hasRequired_default;
function require_default() {
  if (hasRequired_default) return _default;
  hasRequired_default = 1;
  _default = requireCore().extend({
    implicit: [
      requireTimestamp(),
      requireMerge()
    ],
    explicit: [
      requireBinary(),
      requireOmap(),
      requirePairs(),
      requireSet()
    ]
  });
  return _default;
}
var hasRequiredLoader;
function requireLoader() {
  if (hasRequiredLoader) return loader;
  hasRequiredLoader = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const makeSnippet = requireSnippet();
  const DEFAULT_SCHEMA2 = require_default();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CONTEXT_FLOW_IN = 1;
  const CONTEXT_FLOW_OUT = 2;
  const CONTEXT_BLOCK_IN = 3;
  const CONTEXT_BLOCK_OUT = 4;
  const CHOMPING_CLIP = 1;
  const CHOMPING_STRIP = 2;
  const CHOMPING_KEEP = 3;
  const MAX_SEQ_KEY_ITEMS = 20;
  const MAX_SEQ_KEY_LENGTH = 256;
  const PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
  const PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
  const PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
  const PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
  const PATTERN_TAG_URI = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
  function _class(obj) {
    return Object.prototype.toString.call(obj);
  }
  function isEol(c) {
    return c === 10 || c === 13;
  }
  function isWhiteSpace(c) {
    return c === 9 || c === 32;
  }
  function isWsOrEol(c) {
    return c === 9 || c === 32 || c === 10 || c === 13;
  }
  function isFlowIndicator(c) {
    return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
  }
  function fromHexCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    const lc = c | 32;
    if (lc >= 97 && lc <= 102) {
      return lc - 97 + 10;
    }
    return -1;
  }
  function escapedHexLen(c) {
    if (c === 120) {
      return 2;
    }
    if (c === 117) {
      return 4;
    }
    if (c === 85) {
      return 8;
    }
    return 0;
  }
  function fromDecimalCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    return -1;
  }
  function simpleEscapeSequence(c) {
    switch (c) {
      case 48:
        return "\0";
      case 97:
        return "\x07";
      case 98:
        return "\b";
      case 116:
        return "	";
      case 9:
        return "	";
      case 110:
        return "\n";
      case 118:
        return "\v";
      case 102:
        return "\f";
      case 114:
        return "\r";
      case 101:
        return "\x1B";
      case 32:
        return " ";
      case 34:
        return '"';
      case 47:
        return "/";
      case 92:
        return "\\";
      case 78:
        return "\x85";
      case 95:
        return "\xA0";
      case 76:
        return "\u2028";
      case 80:
        return "\u2029";
      default:
        return "";
    }
  }
  function charFromCodepoint(c) {
    if (c <= 65535) {
      return String.fromCharCode(c);
    }
    return String.fromCharCode(
      (c - 65536 >> 10) + 55296,
      (c - 65536 & 1023) + 56320
    );
  }
  function setProperty(object, key, value) {
    if (key === "__proto__") {
      Object.defineProperty(object, key, {
        configurable: true,
        enumerable: true,
        writable: true,
        value
      });
    } else {
      object[key] = value;
    }
  }
  const simpleEscapeCheck = new Array(256);
  const simpleEscapeMap = new Array(256);
  for (let i = 0; i < 256; i++) {
    simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
    simpleEscapeMap[i] = simpleEscapeSequence(i);
  }
  function State(input, options) {
    this.input = input;
    this.filename = options["filename"] || null;
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.onWarning = options["onWarning"] || null;
    this.legacy = options["legacy"] || false;
    this.json = options["json"] || false;
    this.listener = options["listener"] || null;
    this.maxDepth = typeof options["maxDepth"] === "number" ? options["maxDepth"] : 100;
    this.maxTotalMergeKeys = typeof options["maxTotalMergeKeys"] === "number" ? options["maxTotalMergeKeys"] : 1e4;
    this.implicitTypes = this.schema.compiledImplicit;
    this.typeMap = this.schema.compiledTypeMap;
    this.length = input.length;
    this.position = 0;
    this.line = 0;
    this.lineStart = 0;
    this.lineIndent = 0;
    this.depth = 0;
    this.totalMergeKeys = 0;
    this.firstTabInLine = -1;
    this.documents = [];
    this.anchorMapTransactions = [];
  }
  function generateError(state, message) {
    const mark = {
      name: state.filename,
      buffer: state.input.slice(0, -1),
      // omit trailing \0
      position: state.position,
      line: state.line,
      column: state.position - state.lineStart
    };
    mark.snippet = makeSnippet(mark);
    return new YAMLException2(message, mark);
  }
  function throwError(state, message) {
    throw generateError(state, message);
  }
  function throwWarning(state, message) {
    if (state.onWarning) {
      state.onWarning.call(null, generateError(state, message));
    }
  }
  function storeAnchor(state, name, value) {
    const transactions = state.anchorMapTransactions;
    if (transactions.length !== 0) {
      const transaction = transactions[transactions.length - 1];
      if (!_hasOwnProperty.call(transaction, name)) {
        transaction[name] = {
          existed: _hasOwnProperty.call(state.anchorMap, name),
          value: state.anchorMap[name]
        };
      }
    }
    state.anchorMap[name] = value;
  }
  function beginAnchorTransaction(state) {
    state.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
  }
  function commitAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const transactions = state.anchorMapTransactions;
    if (transactions.length === 0) return;
    const parent = transactions[transactions.length - 1];
    const names = Object.keys(transaction);
    for (let index = 0, length = names.length; index < length; index += 1) {
      const name = names[index];
      if (!_hasOwnProperty.call(parent, name)) {
        parent[name] = transaction[name];
      }
    }
  }
  function rollbackAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const names = Object.keys(transaction);
    for (let index = names.length - 1; index >= 0; index -= 1) {
      const entry = transaction[names[index]];
      if (entry.existed) {
        state.anchorMap[names[index]] = entry.value;
      } else {
        delete state.anchorMap[names[index]];
      }
    }
  }
  function snapshotState(state) {
    return {
      position: state.position,
      line: state.line,
      lineStart: state.lineStart,
      lineIndent: state.lineIndent,
      firstTabInLine: state.firstTabInLine,
      tag: state.tag,
      anchor: state.anchor,
      kind: state.kind,
      result: state.result
    };
  }
  function restoreState(state, snapshot) {
    state.position = snapshot.position;
    state.line = snapshot.line;
    state.lineStart = snapshot.lineStart;
    state.lineIndent = snapshot.lineIndent;
    state.firstTabInLine = snapshot.firstTabInLine;
    state.tag = snapshot.tag;
    state.anchor = snapshot.anchor;
    state.kind = snapshot.kind;
    state.result = snapshot.result;
  }
  const directiveHandlers = {
    YAML: function handleYamlDirective(state, name, args) {
      if (state.version !== null) {
        throwError(state, "duplication of %YAML directive");
      }
      if (args.length !== 1) {
        throwError(state, "YAML directive accepts exactly one argument");
      }
      const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
      if (match === null) {
        throwError(state, "ill-formed argument of the YAML directive");
      }
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      if (major !== 1) {
        throwError(state, "unacceptable YAML version of the document");
      }
      state.version = args[0];
      state.checkLineBreaks = minor < 2;
      if (minor !== 1 && minor !== 2) {
        throwWarning(state, "unsupported YAML version of the document");
      }
    },
    TAG: function handleTagDirective(state, name, args) {
      let prefix;
      if (args.length !== 2) {
        throwError(state, "TAG directive accepts exactly two arguments");
      }
      const handle = args[0];
      prefix = args[1];
      if (!PATTERN_TAG_HANDLE.test(handle)) {
        throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
      }
      if (_hasOwnProperty.call(state.tagMap, handle)) {
        throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
      }
      if (!PATTERN_TAG_URI.test(prefix)) {
        throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
      }
      try {
        prefix = decodeURIComponent(prefix);
      } catch (err) {
        throwError(state, "tag prefix is malformed: " + prefix);
      }
      state.tagMap[handle] = prefix;
    }
  };
  function captureSegment(state, start, end, checkJson) {
    if (start < end) {
      const _result = state.input.slice(start, end);
      if (checkJson) {
        for (let _position = 0, _length = _result.length; _position < _length; _position += 1) {
          const _character = _result.charCodeAt(_position);
          if (!(_character === 9 || _character >= 32 && _character <= 1114111)) {
            throwError(state, "expected valid JSON character");
          }
        }
      } else if (PATTERN_NON_PRINTABLE.test(_result)) {
        throwError(state, "the stream contains non-printable characters");
      }
      state.result += _result;
    }
  }
  function chargeMergeWork(state) {
    state.totalMergeKeys++;
    if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) {
      throwError(state, "merge keys exceeded maxTotalMergeKeys (" + state.maxTotalMergeKeys + ")");
    }
  }
  function mergeMappings(state, destination, source, overridableKeys) {
    if (!common2.isObject(source)) {
      throwError(state, "cannot merge mappings; the provided source object is unacceptable");
    }
    chargeMergeWork(state);
    const sourceKeys = Object.keys(source);
    for (let index = 0, quantity = sourceKeys.length; index < quantity; index += 1) {
      const key = sourceKeys[index];
      chargeMergeWork(state);
      if (!_hasOwnProperty.call(destination, key)) {
        setProperty(destination, key, source[key]);
        overridableKeys[key] = true;
      }
    }
  }
  function normalizeKey(key) {
    if (Array.isArray(key)) {
      let result = "";
      for (let index = 0; index < key.length; index++) {
        if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
        let item = key[index];
        if (Array.isArray(item)) return null;
        if (index > 0) result += ",";
        const remaining = MAX_SEQ_KEY_LENGTH - result.length;
        if (item === null || item === void 0) {
          item = "";
        } else if (typeof item === "object") {
          const cls = _class(item);
          if (cls === "[object Object]") item = "[object Object]";
          else if (cls === "[object Uint8Array]") item = "[Binary]";
        }
        const part = String(item);
        if (part.length > remaining) return result + part.slice(0, remaining) + "...";
        result += part;
      }
      return result;
    }
    if (typeof key === "object" && key !== null) {
      const cls = _class(key);
      if (cls === "[object Object]") return "[object Object]";
      if (cls === "[object Uint8Array]") return null;
    }
    return String(key);
  }
  function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
    const normalizedKey = normalizeKey(keyNode);
    if (normalizedKey === null) {
      throwError(state, Array.isArray(keyNode) ? "nested arrays are not supported inside keys" : "binary keys are not supported");
    }
    keyNode = normalizedKey;
    if (_result === null) {
      _result = {};
    }
    if (keyTag === "tag:yaml.org,2002:merge") {
      if (Array.isArray(valueNode)) {
        if (valueNode.length > 100) {
          throwError(state, "abnormal merge sequence size");
        }
        for (let index = 0, quantity = valueNode.length; index < quantity; index += 1) {
          mergeMappings(state, _result, valueNode[index], overridableKeys);
        }
      } else {
        mergeMappings(state, _result, valueNode, overridableKeys);
      }
    } else {
      if (!state.json && !_hasOwnProperty.call(overridableKeys, keyNode) && _hasOwnProperty.call(_result, keyNode)) {
        state.line = startLine || state.line;
        state.lineStart = startLineStart || state.lineStart;
        state.position = startPos || state.position;
        throwError(state, "duplicated mapping key");
      }
      setProperty(_result, keyNode, valueNode);
      delete overridableKeys[keyNode];
    }
    return _result;
  }
  function readLineBreak(state) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 10) {
      state.position++;
    } else if (ch === 13) {
      state.position++;
      if (state.input.charCodeAt(state.position) === 10) {
        state.position++;
      }
    } else {
      throwError(state, "a line break is expected");
    }
    state.line += 1;
    state.lineStart = state.position;
    state.firstTabInLine = -1;
  }
  function skipSeparationSpace(state, allowComments, checkIndent) {
    let lineBreaks = 0;
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      while (isWhiteSpace(ch)) {
        if (ch === 9 && state.firstTabInLine === -1) {
          state.firstTabInLine = state.position;
        }
        ch = state.input.charCodeAt(++state.position);
      }
      if (allowComments && ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (ch !== 10 && ch !== 13 && ch !== 0);
      }
      if (isEol(ch)) {
        readLineBreak(state);
        ch = state.input.charCodeAt(state.position);
        lineBreaks++;
        state.lineIndent = 0;
        while (ch === 32) {
          state.lineIndent++;
          ch = state.input.charCodeAt(++state.position);
        }
      } else {
        break;
      }
    }
    if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
      throwWarning(state, "deficient indentation");
    }
    return lineBreaks;
  }
  function testDocumentSeparator(state) {
    let _position = state.position;
    let ch = state.input.charCodeAt(_position);
    if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(_position + 1) && ch === state.input.charCodeAt(_position + 2)) {
      _position += 3;
      ch = state.input.charCodeAt(_position);
      if (ch === 0 || isWsOrEol(ch)) {
        return true;
      }
    }
    return false;
  }
  function writeFoldedLines(state, count) {
    if (count === 1) {
      state.result += " ";
    } else if (count > 1) {
      state.result += common2.repeat("\n", count - 1);
    }
  }
  function readPlainScalar(state, nodeIndent, withinFlowCollection) {
    let captureStart;
    let captureEnd;
    let hasPendingContent;
    let _line;
    let _lineStart;
    let _lineIndent;
    const _kind = state.kind;
    const _result = state.result;
    let ch = state.input.charCodeAt(state.position);
    if (isWsOrEol(ch) || isFlowIndicator(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96) {
      return false;
    }
    if (ch === 63 || ch === 45) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
        return false;
      }
    }
    state.kind = "scalar";
    state.result = "";
    captureStart = captureEnd = state.position;
    hasPendingContent = false;
    while (ch !== 0) {
      if (ch === 58) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
          break;
        }
      } else if (ch === 35) {
        const preceding = state.input.charCodeAt(state.position - 1);
        if (isWsOrEol(preceding)) {
          break;
        }
      } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && isFlowIndicator(ch)) {
        break;
      } else if (isEol(ch)) {
        _line = state.line;
        _lineStart = state.lineStart;
        _lineIndent = state.lineIndent;
        skipSeparationSpace(state, false, -1);
        if (state.lineIndent >= nodeIndent) {
          hasPendingContent = true;
          ch = state.input.charCodeAt(state.position);
          continue;
        } else {
          state.position = captureEnd;
          state.line = _line;
          state.lineStart = _lineStart;
          state.lineIndent = _lineIndent;
          break;
        }
      }
      if (hasPendingContent) {
        captureSegment(state, captureStart, captureEnd, false);
        writeFoldedLines(state, state.line - _line);
        captureStart = captureEnd = state.position;
        hasPendingContent = false;
      }
      if (!isWhiteSpace(ch)) {
        captureEnd = state.position + 1;
      }
      ch = state.input.charCodeAt(++state.position);
    }
    captureSegment(state, captureStart, captureEnd, false);
    if (state.result) {
      return true;
    }
    state.kind = _kind;
    state.result = _result;
    return false;
  }
  function readSingleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 39) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 39) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (ch === 39) {
          captureStart = state.position;
          state.position++;
          captureEnd = state.position;
        } else {
          return true;
        }
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a single quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a single quoted scalar");
  }
  function readDoubleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 34) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 34) {
        captureSegment(state, captureStart, state.position, true);
        state.position++;
        return true;
      } else if (ch === 92) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (isEol(ch)) {
          skipSeparationSpace(state, false, nodeIndent);
        } else if (ch < 256 && simpleEscapeCheck[ch]) {
          state.result += simpleEscapeMap[ch];
          state.position++;
        } else if ((tmp = escapedHexLen(ch)) > 0) {
          let hexLength = tmp;
          let hexResult = 0;
          for (; hexLength > 0; hexLength--) {
            ch = state.input.charCodeAt(++state.position);
            if ((tmp = fromHexCode(ch)) >= 0) {
              hexResult = (hexResult << 4) + tmp;
            } else {
              throwError(state, "expected hexadecimal character");
            }
          }
          state.result += charFromCodepoint(hexResult);
          state.position++;
        } else {
          throwError(state, "unknown escape sequence");
        }
        captureStart = captureEnd = state.position;
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a double quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a double quoted scalar");
  }
  function readFlowCollection(state, nodeIndent) {
    let readNext = true;
    let _line;
    let _lineStart;
    let _pos;
    const _tag = state.tag;
    let _result;
    const _anchor = state.anchor;
    let terminator;
    let isPair;
    let isExplicitPair;
    let isMapping;
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyNode;
    let keyTag;
    let valueNode;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 91) {
      terminator = 93;
      isMapping = false;
      _result = [];
    } else if (ch === 123) {
      terminator = 125;
      isMapping = true;
      _result = {};
    } else {
      return false;
    }
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    ch = state.input.charCodeAt(++state.position);
    while (ch !== 0) {
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === terminator) {
        state.position++;
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = isMapping ? "mapping" : "sequence";
        state.result = _result;
        return true;
      } else if (!readNext) {
        throwError(state, "missed comma between flow collection entries");
      } else if (ch === 44) {
        throwError(state, "expected the node content, but found ','");
      }
      keyTag = keyNode = valueNode = null;
      isPair = isExplicitPair = false;
      if (ch === 63) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following)) {
          isPair = isExplicitPair = true;
          state.position++;
          skipSeparationSpace(state, true, nodeIndent);
        }
      }
      _line = state.line;
      _lineStart = state.lineStart;
      _pos = state.position;
      composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
      keyTag = state.tag;
      keyNode = state.result;
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if ((isExplicitPair || state.line === _line) && ch === 58) {
        isPair = true;
        ch = state.input.charCodeAt(++state.position);
        skipSeparationSpace(state, true, nodeIndent);
        composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
        valueNode = state.result;
      }
      if (isMapping) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
      } else if (isPair) {
        _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
      } else {
        _result.push(keyNode);
      }
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === 44) {
        readNext = true;
        ch = state.input.charCodeAt(++state.position);
      } else {
        readNext = false;
      }
    }
    throwError(state, "unexpected end of the stream within a flow collection");
  }
  function readBlockScalar(state, nodeIndent) {
    let folding;
    let chomping = CHOMPING_CLIP;
    let didReadContent = false;
    let detectedIndent = false;
    let textIndent = nodeIndent;
    let emptyLines = 0;
    let atMoreIndented = false;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 124) {
      folding = false;
    } else if (ch === 62) {
      folding = true;
    } else {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    while (ch !== 0) {
      ch = state.input.charCodeAt(++state.position);
      if (ch === 43 || ch === 45) {
        if (CHOMPING_CLIP === chomping) {
          chomping = ch === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
        } else {
          throwError(state, "repeat of a chomping mode identifier");
        }
      } else if ((tmp = fromDecimalCode(ch)) >= 0) {
        if (tmp === 0) {
          throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
        } else if (!detectedIndent) {
          textIndent = nodeIndent + tmp - 1;
          detectedIndent = true;
        } else {
          throwError(state, "repeat of an indentation width identifier");
        }
      } else {
        break;
      }
    }
    if (isWhiteSpace(ch)) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (isWhiteSpace(ch));
      if (ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (!isEol(ch) && ch !== 0);
      }
    }
    while (ch !== 0) {
      readLineBreak(state);
      state.lineIndent = 0;
      ch = state.input.charCodeAt(state.position);
      while ((!detectedIndent || state.lineIndent < textIndent) && ch === 32) {
        state.lineIndent++;
        ch = state.input.charCodeAt(++state.position);
      }
      if (!detectedIndent && state.lineIndent > textIndent) {
        textIndent = state.lineIndent;
      }
      if (isEol(ch)) {
        emptyLines++;
        continue;
      }
      if (!detectedIndent && textIndent === 0) {
        throwError(state, "missing indentation for block scalar");
      }
      if (state.lineIndent < textIndent) {
        if (chomping === CHOMPING_KEEP) {
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (chomping === CHOMPING_CLIP) {
          if (didReadContent) {
            state.result += "\n";
          }
        }
        break;
      }
      if (folding) {
        if (isWhiteSpace(ch)) {
          atMoreIndented = true;
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (atMoreIndented) {
          atMoreIndented = false;
          state.result += common2.repeat("\n", emptyLines + 1);
        } else if (emptyLines === 0) {
          if (didReadContent) {
            state.result += " ";
          }
        } else {
          state.result += common2.repeat("\n", emptyLines);
        }
      } else {
        state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
      }
      didReadContent = true;
      detectedIndent = true;
      emptyLines = 0;
      const captureStart = state.position;
      while (!isEol(ch) && ch !== 0) {
        ch = state.input.charCodeAt(++state.position);
      }
      captureSegment(state, captureStart, state.position, false);
    }
    return true;
  }
  function readBlockSequence(state, nodeIndent) {
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = [];
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (ch !== 45) {
        break;
      }
      const following = state.input.charCodeAt(state.position + 1);
      if (!isWsOrEol(following)) {
        break;
      }
      detected = true;
      state.position++;
      if (skipSeparationSpace(state, true, -1)) {
        if (state.lineIndent <= nodeIndent) {
          _result.push(null);
          ch = state.input.charCodeAt(state.position);
          continue;
        }
      }
      const _line = state.line;
      composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
      _result.push(state.result);
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a sequence entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "sequence";
      state.result = _result;
      return true;
    }
    return false;
  }
  function readBlockMapping(state, nodeIndent, flowIndent) {
    let allowCompact;
    let _keyLine;
    let _keyLineStart;
    let _keyPos;
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = {};
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyTag = null;
    let keyNode = null;
    let valueNode = null;
    let atExplicitKey = false;
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (!atExplicitKey && state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      const following = state.input.charCodeAt(state.position + 1);
      const _line = state.line;
      if ((ch === 63 || ch === 58) && isWsOrEol(following)) {
        if (ch === 63) {
          if (atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          detected = true;
          atExplicitKey = true;
          allowCompact = true;
        } else if (atExplicitKey) {
          atExplicitKey = false;
          allowCompact = true;
        } else {
          throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
        }
        state.position += 1;
        ch = following;
      } else {
        _keyLine = state.line;
        _keyLineStart = state.lineStart;
        _keyPos = state.position;
        if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
          break;
        }
        if (state.line === _line) {
          ch = state.input.charCodeAt(state.position);
          while (isWhiteSpace(ch)) {
            ch = state.input.charCodeAt(++state.position);
          }
          if (ch === 58) {
            ch = state.input.charCodeAt(++state.position);
            if (!isWsOrEol(ch)) {
              throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
            }
            if (atExplicitKey) {
              storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
              keyTag = keyNode = valueNode = null;
            }
            detected = true;
            atExplicitKey = false;
            allowCompact = false;
            keyTag = state.tag;
            keyNode = state.result;
          } else if (detected) {
            throwError(state, "can not read an implicit mapping pair; a colon is missed");
          } else {
            state.tag = _tag;
            state.anchor = _anchor;
            return true;
          }
        } else if (detected) {
          throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
        } else {
          state.tag = _tag;
          state.anchor = _anchor;
          return true;
        }
      }
      if (state.line === _line || state.lineIndent > nodeIndent) {
        if (atExplicitKey) {
          _keyLine = state.line;
          _keyLineStart = state.lineStart;
          _keyPos = state.position;
        }
        if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
          if (atExplicitKey) {
            keyNode = state.result;
          } else {
            valueNode = state.result;
          }
        }
        if (!atExplicitKey) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
          keyTag = keyNode = valueNode = null;
        }
        skipSeparationSpace(state, true, -1);
        ch = state.input.charCodeAt(state.position);
      }
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a mapping entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (atExplicitKey) {
      storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "mapping";
      state.result = _result;
    }
    return detected;
  }
  function readTagProperty(state) {
    let isVerbatim = false;
    let isNamed = false;
    let tagHandle;
    let tagName;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 33) return false;
    if (state.tag !== null) {
      throwError(state, "duplication of a tag property");
    }
    ch = state.input.charCodeAt(++state.position);
    if (ch === 60) {
      isVerbatim = true;
      ch = state.input.charCodeAt(++state.position);
    } else if (ch === 33) {
      isNamed = true;
      tagHandle = "!!";
      ch = state.input.charCodeAt(++state.position);
    } else {
      tagHandle = "!";
    }
    let _position = state.position;
    if (isVerbatim) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (ch !== 0 && ch !== 62);
      if (state.position < state.length) {
        tagName = state.input.slice(_position, state.position);
        ch = state.input.charCodeAt(++state.position);
      } else {
        throwError(state, "unexpected end of the stream within a verbatim tag");
      }
    } else {
      while (ch !== 0 && !isWsOrEol(ch)) {
        if (ch === 33) {
          if (!isNamed) {
            tagHandle = state.input.slice(_position - 1, state.position + 1);
            if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
              throwError(state, "named tag handle cannot contain such characters");
            }
            isNamed = true;
            _position = state.position + 1;
          } else {
            throwError(state, "tag suffix cannot contain exclamation marks");
          }
        }
        ch = state.input.charCodeAt(++state.position);
      }
      tagName = state.input.slice(_position, state.position);
      if (PATTERN_FLOW_INDICATORS.test(tagName)) {
        throwError(state, "tag suffix cannot contain flow indicator characters");
      }
    }
    if (tagName && !PATTERN_TAG_URI.test(tagName)) {
      throwError(state, "tag name cannot contain such characters: " + tagName);
    }
    try {
      tagName = decodeURIComponent(tagName);
    } catch (err) {
      throwError(state, "tag name is malformed: " + tagName);
    }
    if (isVerbatim) {
      state.tag = tagName;
    } else if (_hasOwnProperty.call(state.tagMap, tagHandle)) {
      state.tag = state.tagMap[tagHandle] + tagName;
    } else if (tagHandle === "!") {
      state.tag = "!" + tagName;
    } else if (tagHandle === "!!") {
      state.tag = "tag:yaml.org,2002:" + tagName;
    } else {
      throwError(state, 'undeclared tag handle "' + tagHandle + '"');
    }
    return true;
  }
  function readAnchorProperty(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 38) return false;
    if (state.anchor !== null) {
      throwError(state, "duplication of an anchor property");
    }
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an anchor node must contain at least one character");
    }
    state.anchor = state.input.slice(_position, state.position);
    return true;
  }
  function readAlias(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 42) return false;
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an alias node must contain at least one character");
    }
    const alias = state.input.slice(_position, state.position);
    if (!_hasOwnProperty.call(state.anchorMap, alias)) {
      throwError(state, 'unidentified alias "' + alias + '"');
    }
    state.result = state.anchorMap[alias];
    skipSeparationSpace(state, true, -1);
    return true;
  }
  function tryReadBlockMappingFromProperty(state, propertyStart, nodeIndent, flowIndent) {
    const fallbackState = snapshotState(state);
    beginAnchorTransaction(state);
    restoreState(state, propertyStart);
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    if (readBlockMapping(state, nodeIndent, flowIndent) && state.kind === "mapping") {
      commitAnchorTransaction(state);
      return true;
    }
    rollbackAnchorTransaction(state);
    restoreState(state, fallbackState);
    return false;
  }
  function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
    let allowBlockScalars;
    let allowBlockCollections;
    let indentStatus = 1;
    let atNewLine = false;
    let hasContent = false;
    let propertyStart = null;
    let type2;
    let flowIndent;
    let blockIndent;
    if (state.depth >= state.maxDepth) {
      throwError(state, "nesting exceeded maxDepth (" + state.maxDepth + ")");
    }
    state.depth += 1;
    if (state.listener !== null) {
      state.listener("open", state);
    }
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    const allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
    if (allowToSeek) {
      if (skipSeparationSpace(state, true, -1)) {
        atNewLine = true;
        if (state.lineIndent > parentIndent) {
          indentStatus = 1;
        } else if (state.lineIndent === parentIndent) {
          indentStatus = 0;
        } else if (state.lineIndent < parentIndent) {
          indentStatus = -1;
        }
      }
    }
    if (indentStatus === 1) {
      while (true) {
        const ch = state.input.charCodeAt(state.position);
        const propertyState = snapshotState(state);
        if (atNewLine && (ch === 33 && state.tag !== null || ch === 38 && state.anchor !== null)) {
          break;
        }
        if (!readTagProperty(state) && !readAnchorProperty(state)) {
          break;
        }
        if (propertyStart === null) {
          propertyStart = propertyState;
        }
        if (skipSeparationSpace(state, true, -1)) {
          atNewLine = true;
          allowBlockCollections = allowBlockStyles;
          if (state.lineIndent > parentIndent) {
            indentStatus = 1;
          } else if (state.lineIndent === parentIndent) {
            indentStatus = 0;
          } else if (state.lineIndent < parentIndent) {
            indentStatus = -1;
          }
        } else {
          allowBlockCollections = false;
        }
      }
    }
    if (allowBlockCollections) {
      allowBlockCollections = atNewLine || allowCompact;
    }
    if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
      if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
        flowIndent = parentIndent;
      } else {
        flowIndent = parentIndent + 1;
      }
      blockIndent = state.position - state.lineStart;
      if (indentStatus === 1) {
        if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
          hasContent = true;
        } else {
          const ch = state.input.charCodeAt(state.position);
          if (propertyStart !== null && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62 && tryReadBlockMappingFromProperty(
            state,
            propertyStart,
            propertyStart.position - propertyStart.lineStart,
            flowIndent
          )) {
            hasContent = true;
          } else if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
            hasContent = true;
          } else if (readAlias(state)) {
            hasContent = true;
            if (state.tag !== null || state.anchor !== null) {
              throwError(state, "alias node should not have any properties");
            }
          } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
            hasContent = true;
            if (state.tag === null) {
              state.tag = "?";
            }
          }
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
        }
      } else if (indentStatus === 0) {
        hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
      }
    }
    if (state.tag === null) {
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, state.result);
      }
    } else if (state.tag === "?") {
      if (state.result !== null && state.kind !== "scalar") {
        throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
      }
      for (let typeIndex = 0, typeQuantity = state.implicitTypes.length; typeIndex < typeQuantity; typeIndex += 1) {
        type2 = state.implicitTypes[typeIndex];
        if (type2.resolve(state.result)) {
          state.result = type2.construct(state.result);
          state.tag = type2.tag;
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
          break;
        }
      }
    } else if (state.tag !== "!") {
      if (_hasOwnProperty.call(state.typeMap[state.kind || "fallback"], state.tag)) {
        type2 = state.typeMap[state.kind || "fallback"][state.tag];
      } else {
        type2 = null;
        const typeList = state.typeMap.multi[state.kind || "fallback"];
        for (let typeIndex = 0, typeQuantity = typeList.length; typeIndex < typeQuantity; typeIndex += 1) {
          if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
            type2 = typeList[typeIndex];
            break;
          }
        }
      }
      if (!type2) {
        throwError(state, "unknown tag !<" + state.tag + ">");
      }
      if (state.result !== null && type2.kind !== state.kind) {
        throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type2.kind + '", not "' + state.kind + '"');
      }
      if (!type2.resolve(state.result, state.tag)) {
        throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
      } else {
        state.result = type2.construct(state.result, state.tag);
        if (state.anchor !== null) {
          storeAnchor(state, state.anchor, state.result);
        }
      }
    }
    if (state.listener !== null) {
      state.listener("close", state);
    }
    state.depth -= 1;
    return state.tag !== null || state.anchor !== null || hasContent;
  }
  function readDocument(state) {
    const documentStart = state.position;
    let hasDirectives = false;
    let ch;
    state.version = null;
    state.checkLineBreaks = state.legacy;
    state.tagMap = /* @__PURE__ */ Object.create(null);
    state.anchorMap = /* @__PURE__ */ Object.create(null);
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if (state.lineIndent > 0 || ch !== 37) {
        break;
      }
      hasDirectives = true;
      ch = state.input.charCodeAt(++state.position);
      let _position = state.position;
      while (ch !== 0 && !isWsOrEol(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      const directiveName = state.input.slice(_position, state.position);
      const directiveArgs = [];
      if (directiveName.length < 1) {
        throwError(state, "directive name must not be less than one character in length");
      }
      while (ch !== 0) {
        while (isWhiteSpace(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        if (ch === 35) {
          do {
            ch = state.input.charCodeAt(++state.position);
          } while (ch !== 0 && !isEol(ch));
          break;
        }
        if (isEol(ch)) break;
        _position = state.position;
        while (ch !== 0 && !isWsOrEol(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        directiveArgs.push(state.input.slice(_position, state.position));
      }
      if (ch !== 0) readLineBreak(state);
      if (_hasOwnProperty.call(directiveHandlers, directiveName)) {
        directiveHandlers[directiveName](state, directiveName, directiveArgs);
      } else {
        throwWarning(state, 'unknown document directive "' + directiveName + '"');
      }
    }
    skipSeparationSpace(state, true, -1);
    if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
      state.position += 3;
      skipSeparationSpace(state, true, -1);
    } else if (hasDirectives) {
      throwError(state, "directives end mark is expected");
    }
    composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
    skipSeparationSpace(state, true, -1);
    if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
      throwWarning(state, "non-ASCII line breaks are interpreted as content");
    }
    state.documents.push(state.result);
    if (state.position === state.lineStart && testDocumentSeparator(state)) {
      if (state.input.charCodeAt(state.position) === 46) {
        state.position += 3;
        skipSeparationSpace(state, true, -1);
      }
      return;
    }
    if (state.position < state.length - 1) {
      throwError(state, "end of the stream or a document separator is expected");
    }
  }
  function loadDocuments(input, options) {
    input = String(input);
    options = options || {};
    if (input.length !== 0) {
      if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
        input += "\n";
      }
      if (input.charCodeAt(0) === 65279) {
        input = input.slice(1);
      }
    }
    const state = new State(input, options);
    const nullpos = input.indexOf("\0");
    if (nullpos !== -1) {
      state.position = nullpos;
      throwError(state, "null byte is not allowed in input");
    }
    state.input += "\0";
    while (state.input.charCodeAt(state.position) === 32) {
      state.lineIndent += 1;
      state.position += 1;
    }
    while (state.position < state.length - 1) {
      readDocument(state);
    }
    return state.documents;
  }
  function loadAll2(input, iterator, options) {
    if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
      options = iterator;
      iterator = null;
    }
    const documents = loadDocuments(input, options);
    if (typeof iterator !== "function") {
      return documents;
    }
    for (let index = 0, length = documents.length; index < length; index += 1) {
      iterator(documents[index]);
    }
  }
  function load2(input, options) {
    const documents = loadDocuments(input, options);
    if (documents.length === 0) {
      return void 0;
    } else if (documents.length === 1) {
      return documents[0];
    }
    throw new YAMLException2("expected a single document in the stream, but found more");
  }
  loader.loadAll = loadAll2;
  loader.load = load2;
  return loader;
}
var dumper = {};
var hasRequiredDumper;
function requireDumper() {
  if (hasRequiredDumper) return dumper;
  hasRequiredDumper = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const DEFAULT_SCHEMA2 = require_default();
  const _toString = Object.prototype.toString;
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CHAR_BOM = 65279;
  const CHAR_TAB = 9;
  const CHAR_LINE_FEED = 10;
  const CHAR_CARRIAGE_RETURN = 13;
  const CHAR_SPACE = 32;
  const CHAR_EXCLAMATION = 33;
  const CHAR_DOUBLE_QUOTE = 34;
  const CHAR_SHARP = 35;
  const CHAR_PERCENT = 37;
  const CHAR_AMPERSAND = 38;
  const CHAR_SINGLE_QUOTE = 39;
  const CHAR_ASTERISK = 42;
  const CHAR_COMMA = 44;
  const CHAR_MINUS = 45;
  const CHAR_COLON = 58;
  const CHAR_EQUALS = 61;
  const CHAR_GREATER_THAN = 62;
  const CHAR_QUESTION = 63;
  const CHAR_COMMERCIAL_AT = 64;
  const CHAR_LEFT_SQUARE_BRACKET = 91;
  const CHAR_RIGHT_SQUARE_BRACKET = 93;
  const CHAR_GRAVE_ACCENT = 96;
  const CHAR_LEFT_CURLY_BRACKET = 123;
  const CHAR_VERTICAL_LINE = 124;
  const CHAR_RIGHT_CURLY_BRACKET = 125;
  const ESCAPE_SEQUENCES = {};
  ESCAPE_SEQUENCES[0] = "\\0";
  ESCAPE_SEQUENCES[7] = "\\a";
  ESCAPE_SEQUENCES[8] = "\\b";
  ESCAPE_SEQUENCES[9] = "\\t";
  ESCAPE_SEQUENCES[10] = "\\n";
  ESCAPE_SEQUENCES[11] = "\\v";
  ESCAPE_SEQUENCES[12] = "\\f";
  ESCAPE_SEQUENCES[13] = "\\r";
  ESCAPE_SEQUENCES[27] = "\\e";
  ESCAPE_SEQUENCES[34] = '\\"';
  ESCAPE_SEQUENCES[92] = "\\\\";
  ESCAPE_SEQUENCES[133] = "\\N";
  ESCAPE_SEQUENCES[160] = "\\_";
  ESCAPE_SEQUENCES[8232] = "\\L";
  ESCAPE_SEQUENCES[8233] = "\\P";
  const DEPRECATED_BOOLEANS_SYNTAX = [
    "y",
    "Y",
    "yes",
    "Yes",
    "YES",
    "on",
    "On",
    "ON",
    "n",
    "N",
    "no",
    "No",
    "NO",
    "off",
    "Off",
    "OFF"
  ];
  const DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
  function compileStyleMap(schema2, map2) {
    if (map2 === null) return {};
    const result = {};
    const keys = Object.keys(map2);
    for (let index = 0, length = keys.length; index < length; index += 1) {
      let tag = keys[index];
      let style = String(map2[tag]);
      if (tag.slice(0, 2) === "!!") {
        tag = "tag:yaml.org,2002:" + tag.slice(2);
      }
      const type2 = schema2.compiledTypeMap["fallback"][tag];
      if (type2 && _hasOwnProperty.call(type2.styleAliases, style)) {
        style = type2.styleAliases[style];
      }
      result[tag] = style;
    }
    return result;
  }
  function encodeHex(character) {
    let handle;
    let length;
    const string = character.toString(16).toUpperCase();
    if (character <= 255) {
      handle = "x";
      length = 2;
    } else if (character <= 65535) {
      handle = "u";
      length = 4;
    } else if (character <= 4294967295) {
      handle = "U";
      length = 8;
    } else {
      throw new YAMLException2("code point within a string may not be greater than 0xFFFFFFFF");
    }
    return "\\" + handle + common2.repeat("0", length - string.length) + string;
  }
  const QUOTING_TYPE_SINGLE = 1;
  const QUOTING_TYPE_DOUBLE = 2;
  function State(options) {
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.indent = Math.max(1, options["indent"] || 2);
    this.noArrayIndent = options["noArrayIndent"] || false;
    this.skipInvalid = options["skipInvalid"] || false;
    this.flowLevel = common2.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
    this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
    this.sortKeys = options["sortKeys"] || false;
    this.lineWidth = options["lineWidth"] || 80;
    this.noRefs = options["noRefs"] || false;
    this.noCompatMode = options["noCompatMode"] || false;
    this.condenseFlow = options["condenseFlow"] || false;
    this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
    this.forceQuotes = options["forceQuotes"] || false;
    this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
    this.implicitTypes = this.schema.compiledImplicit;
    this.explicitTypes = this.schema.compiledExplicit;
    this.tag = null;
    this.result = "";
    this.duplicates = [];
    this.usedDuplicates = null;
  }
  function indentString(string, spaces) {
    const ind = common2.repeat(" ", spaces);
    let position = 0;
    let result = "";
    const length = string.length;
    while (position < length) {
      let line;
      const next = string.indexOf("\n", position);
      if (next === -1) {
        line = string.slice(position);
        position = length;
      } else {
        line = string.slice(position, next + 1);
        position = next + 1;
      }
      if (line.length && line !== "\n") result += ind;
      result += line;
    }
    return result;
  }
  function generateNextLine(state, level) {
    return "\n" + common2.repeat(" ", state.indent * level);
  }
  function testImplicitResolving(state, str2) {
    for (let index = 0, length = state.implicitTypes.length; index < length; index += 1) {
      const type2 = state.implicitTypes[index];
      if (type2.resolve(str2)) {
        return true;
      }
    }
    return false;
  }
  function isWhitespace(c) {
    return c === CHAR_SPACE || c === CHAR_TAB;
  }
  function isPrintable(c) {
    return c >= 32 && c <= 126 || c >= 161 && c <= 55295 && c !== 8232 && c !== 8233 || c >= 57344 && c <= 65533 && c !== CHAR_BOM || c >= 65536 && c <= 1114111;
  }
  function isNsCharOrWhitespace(c) {
    return isPrintable(c) && c !== CHAR_BOM && // - b-char
    c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
  }
  function isPlainSafe(c, prev, inblock) {
    const cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
    const cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
    return (
      // ns-plain-safe
      (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && // - c-flow-indicator
      c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && // ns-plain-char
      c !== CHAR_SHARP && // false on '#'
      !(prev === CHAR_COLON && !cIsNsChar) || // false on ': '
      isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || // change to true on '[^ ]#'
      prev === CHAR_COLON && cIsNsChar
    );
  }
  function isPlainSafeFirst(c) {
    return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && // - s-white
    // - (c-indicator ::=
    // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
    c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
    c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && // | “%” | “@” | “`”)
    c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
  }
  function isPlainSafeLast(c) {
    return !isWhitespace(c) && c !== CHAR_COLON;
  }
  function codePointAt(string, pos) {
    const first = string.charCodeAt(pos);
    let second;
    if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
      second = string.charCodeAt(pos + 1);
      if (second >= 56320 && second <= 57343) {
        return (first - 55296) * 1024 + second - 56320 + 65536;
      }
    }
    return first;
  }
  function needIndentIndicator(string) {
    const leadingSpaceRe = /^\n* /;
    return leadingSpaceRe.test(string);
  }
  const STYLE_PLAIN = 1;
  const STYLE_SINGLE = 2;
  const STYLE_LITERAL = 3;
  const STYLE_FOLDED = 4;
  const STYLE_DOUBLE = 5;
  function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
    let i;
    let char = 0;
    let prevChar = null;
    let hasLineBreak = false;
    let hasFoldableLine = false;
    const shouldTrackWidth = lineWidth !== -1;
    let previousLineBreak = -1;
    let plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
    if (singleLineOnly || forceQuotes) {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
    } else {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (char === CHAR_LINE_FEED) {
          hasLineBreak = true;
          if (shouldTrackWidth) {
            hasFoldableLine = hasFoldableLine || // Foldable line = too long, and not more-indented.
            i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
            previousLineBreak = i;
          }
        } else if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
      hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
    }
    if (!hasLineBreak && !hasFoldableLine) {
      if (plain && !forceQuotes && !testAmbiguousType(string)) {
        return STYLE_PLAIN;
      }
      return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
    }
    if (indentPerLevel > 9 && needIndentIndicator(string)) {
      return STYLE_DOUBLE;
    }
    if (!forceQuotes) {
      return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
    }
    return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
  }
  function writeScalar(state, string, level, iskey, inblock) {
    state.dump = function() {
      if (string.length === 0) {
        return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
      }
      if (!state.noCompatMode) {
        if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
          return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
        }
      }
      const indent = state.indent * Math.max(1, level);
      const lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
      const singleLineOnly = iskey || // No block styles in flow mode.
      state.flowLevel > -1 && level >= state.flowLevel;
      function testAmbiguity(string2) {
        return testImplicitResolving(state, string2);
      }
      switch (chooseScalarStyle(
        string,
        singleLineOnly,
        state.indent,
        lineWidth,
        testAmbiguity,
        state.quotingType,
        state.forceQuotes && !iskey,
        inblock
      )) {
        case STYLE_PLAIN:
          return string;
        case STYLE_SINGLE:
          return "'" + string.replace(/'/g, "''") + "'";
        case STYLE_LITERAL:
          return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
        case STYLE_FOLDED:
          return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
        case STYLE_DOUBLE:
          return '"' + escapeString(string) + '"';
        default:
          throw new YAMLException2("impossible error: invalid scalar style");
      }
    }();
  }
  function blockHeader(string, indentPerLevel) {
    const indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
    const clip = string[string.length - 1] === "\n";
    const keep = clip && (string[string.length - 2] === "\n" || string === "\n");
    const chomp = keep ? "+" : clip ? "" : "-";
    return indentIndicator + chomp + "\n";
  }
  function dropEndingNewline(string) {
    return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
  }
  function foldString(string, width) {
    const lineRe = /(\n+)([^\n]*)/g;
    let result = function() {
      let nextLF = string.indexOf("\n");
      nextLF = nextLF !== -1 ? nextLF : string.length;
      lineRe.lastIndex = nextLF;
      return foldLine(string.slice(0, nextLF), width);
    }();
    let prevMoreIndented = string[0] === "\n" || string[0] === " ";
    let moreIndented;
    let match;
    while (match = lineRe.exec(string)) {
      const prefix = match[1];
      const line = match[2];
      moreIndented = line[0] === " ";
      result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
      prevMoreIndented = moreIndented;
    }
    return result;
  }
  function foldLine(line, width) {
    if (line === "" || line[0] === " ") return line;
    const breakRe = / [^ ]/g;
    let match;
    let start = 0;
    let end;
    let curr = 0;
    let next = 0;
    let result = "";
    while (match = breakRe.exec(line)) {
      next = match.index;
      if (next - start > width) {
        end = curr > start ? curr : next;
        result += "\n" + line.slice(start, end);
        start = end + 1;
      }
      curr = next;
    }
    result += "\n";
    if (line.length - start > width && curr > start) {
      result += line.slice(start, curr) + "\n" + line.slice(curr + 1);
    } else {
      result += line.slice(start);
    }
    return result.slice(1);
  }
  function escapeString(string) {
    let result = "";
    let char = 0;
    for (let i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
      char = codePointAt(string, i);
      const escapeSeq = ESCAPE_SEQUENCES[char];
      if (!escapeSeq && isPrintable(char)) {
        result += string[i];
        if (char >= 65536) result += string[i + 1];
      } else {
        result += escapeSeq || encodeHex(char);
      }
    }
    return result;
  }
  function writeFlowSequence(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
        if (_result !== "") _result += "," + (!state.condenseFlow ? " " : "");
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = "[" + _result + "]";
  }
  function writeBlockSequence(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
        if (!compact || _result !== "") {
          _result += generateNextLine(state, level);
        }
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          _result += "-";
        } else {
          _result += "- ";
        }
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = _result || "[]";
  }
  function writeFlowMapping(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (_result !== "") pairBuffer += ", ";
      if (state.condenseFlow) pairBuffer += '"';
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level, objectKey, false, false)) {
        continue;
      }
      if (state.dump.length > 1024) pairBuffer += "? ";
      pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
      if (!writeNode(state, level, objectValue, false, false)) {
        continue;
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = "{" + _result + "}";
  }
  function writeBlockMapping(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    if (state.sortKeys === true) {
      objectKeyList.sort();
    } else if (typeof state.sortKeys === "function") {
      objectKeyList.sort(state.sortKeys);
    } else if (state.sortKeys) {
      throw new YAMLException2("sortKeys must be a boolean or a function");
    }
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (!compact || _result !== "") {
        pairBuffer += generateNextLine(state, level);
      }
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level + 1, objectKey, true, true, true)) {
        continue;
      }
      const explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
      if (explicitPair) {
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          pairBuffer += "?";
        } else {
          pairBuffer += "? ";
        }
      }
      pairBuffer += state.dump;
      if (explicitPair) {
        pairBuffer += generateNextLine(state, level);
      }
      if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
        continue;
      }
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        pairBuffer += ":";
      } else {
        pairBuffer += ": ";
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = _result || "{}";
  }
  function detectType(state, object, explicit) {
    const typeList = explicit ? state.explicitTypes : state.implicitTypes;
    for (let index = 0, length = typeList.length; index < length; index += 1) {
      const type2 = typeList[index];
      if ((type2.instanceOf || type2.predicate) && (!type2.instanceOf || typeof object === "object" && object instanceof type2.instanceOf) && (!type2.predicate || type2.predicate(object))) {
        if (explicit) {
          if (type2.multi && type2.representName) {
            state.tag = type2.representName(object);
          } else {
            state.tag = type2.tag;
          }
        } else {
          state.tag = "?";
        }
        if (type2.represent) {
          const style = state.styleMap[type2.tag] || type2.defaultStyle;
          let _result;
          if (_toString.call(type2.represent) === "[object Function]") {
            _result = type2.represent(object, style);
          } else if (_hasOwnProperty.call(type2.represent, style)) {
            _result = type2.represent[style](object, style);
          } else {
            throw new YAMLException2("!<" + type2.tag + '> tag resolver accepts not "' + style + '" style');
          }
          state.dump = _result;
        }
        return true;
      }
    }
    return false;
  }
  function writeNode(state, level, object, block, compact, iskey, isblockseq) {
    state.tag = null;
    state.dump = object;
    if (!detectType(state, object, false)) {
      detectType(state, object, true);
    }
    const type2 = _toString.call(state.dump);
    const inblock = block;
    if (block) {
      block = state.flowLevel < 0 || state.flowLevel > level;
    }
    const objectOrArray = type2 === "[object Object]" || type2 === "[object Array]";
    let duplicateIndex;
    let duplicate;
    if (objectOrArray) {
      duplicateIndex = state.duplicates.indexOf(object);
      duplicate = duplicateIndex !== -1;
    }
    if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
      compact = false;
    }
    if (duplicate && state.usedDuplicates[duplicateIndex]) {
      state.dump = "*ref_" + duplicateIndex;
    } else {
      if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
        state.usedDuplicates[duplicateIndex] = true;
      }
      if (type2 === "[object Object]") {
        if (block && Object.keys(state.dump).length !== 0) {
          writeBlockMapping(state, level, state.dump, compact);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowMapping(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object Array]") {
        if (block && state.dump.length !== 0) {
          if (state.noArrayIndent && !isblockseq && level > 0) {
            writeBlockSequence(state, level - 1, state.dump, compact);
          } else {
            writeBlockSequence(state, level, state.dump, compact);
          }
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowSequence(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object String]") {
        if (state.tag !== "?") {
          writeScalar(state, state.dump, level, iskey, inblock);
        }
      } else if (type2 === "[object Undefined]") {
        return false;
      } else {
        if (state.skipInvalid) return false;
        throw new YAMLException2("unacceptable kind of an object to dump " + type2);
      }
      if (state.tag !== null && state.tag !== "?") {
        let tagStr = encodeURI(
          state.tag[0] === "!" ? state.tag.slice(1) : state.tag
        ).replace(/!/g, "%21");
        if (state.tag[0] === "!") {
          tagStr = "!" + tagStr;
        } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
          tagStr = "!!" + tagStr.slice(18);
        } else {
          tagStr = "!<" + tagStr + ">";
        }
        state.dump = tagStr + " " + state.dump;
      }
    }
    return true;
  }
  function getDuplicateReferences(object, state) {
    const objects = [];
    const duplicatesIndexes = [];
    inspectNode(object, objects, duplicatesIndexes);
    const length = duplicatesIndexes.length;
    for (let index = 0; index < length; index += 1) {
      state.duplicates.push(objects[duplicatesIndexes[index]]);
    }
    state.usedDuplicates = new Array(length);
  }
  function inspectNode(object, objects, duplicatesIndexes) {
    if (object !== null && typeof object === "object") {
      const index = objects.indexOf(object);
      if (index !== -1) {
        if (duplicatesIndexes.indexOf(index) === -1) {
          duplicatesIndexes.push(index);
        }
      } else {
        objects.push(object);
        if (Array.isArray(object)) {
          for (let i = 0, length = object.length; i < length; i += 1) {
            inspectNode(object[i], objects, duplicatesIndexes);
          }
        } else {
          const objectKeyList = Object.keys(object);
          for (let i = 0, length = objectKeyList.length; i < length; i += 1) {
            inspectNode(object[objectKeyList[i]], objects, duplicatesIndexes);
          }
        }
      }
    }
  }
  function dump2(input, options) {
    options = options || {};
    const state = new State(options);
    if (!state.noRefs) getDuplicateReferences(input, state);
    let value = input;
    if (state.replacer) {
      value = state.replacer.call({ "": value }, "", value);
    }
    if (writeNode(state, 0, value, true, true)) return state.dump + "\n";
    return "";
  }
  dumper.dump = dump2;
  return dumper;
}
var hasRequiredJsYaml;
function requireJsYaml() {
  if (hasRequiredJsYaml) return jsYaml;
  hasRequiredJsYaml = 1;
  const loader2 = requireLoader();
  const dumper2 = requireDumper();
  function renamed(from, to) {
    return function() {
      throw new Error("Function yaml." + from + " is removed in js-yaml 4. Use yaml." + to + " instead, which is now safe by default.");
    };
  }
  jsYaml.Type = requireType();
  jsYaml.Schema = requireSchema();
  jsYaml.FAILSAFE_SCHEMA = requireFailsafe();
  jsYaml.JSON_SCHEMA = requireJson();
  jsYaml.CORE_SCHEMA = requireCore();
  jsYaml.DEFAULT_SCHEMA = require_default();
  jsYaml.load = loader2.load;
  jsYaml.loadAll = loader2.loadAll;
  jsYaml.dump = dumper2.dump;
  jsYaml.YAMLException = requireException();
  jsYaml.types = {
    binary: requireBinary(),
    float: requireFloat(),
    map: requireMap(),
    null: require_null(),
    pairs: requirePairs(),
    set: requireSet(),
    timestamp: requireTimestamp(),
    bool: requireBool(),
    int: requireInt(),
    merge: requireMerge(),
    omap: requireOmap(),
    seq: requireSeq(),
    str: requireStr()
  };
  jsYaml.safeLoad = renamed("safeLoad", "load");
  jsYaml.safeLoadAll = renamed("safeLoadAll", "loadAll");
  jsYaml.safeDump = renamed("safeDump", "dump");
  return jsYaml;
}
var jsYamlExports = requireJsYaml();
var yaml = /* @__PURE__ */ getDefaultExportFromCjs(jsYamlExports);
var {
  Type,
  Schema,
  FAILSAFE_SCHEMA,
  JSON_SCHEMA,
  CORE_SCHEMA,
  DEFAULT_SCHEMA,
  load,
  loadAll,
  dump,
  YAMLException,
  types,
  safeLoad,
  safeLoadAll,
  safeDump
} = yaml;

// src/override.mjs
var main = (config, profileName) => {
  if (!config || typeof config !== "object" || Array.isArray(config)) config = {};
  let customDirectList = [
    // 国内常用服务兜底直连（规则集漏网时用）
    "deepseek.com",
    // 腾讯 / 微信
    "qq.com",
    "qpic.cn",
    "qlogo.cn",
    "gtimg.com",
    "servicewechat.com",
    "tenpay.com",
    // 阿里 / 淘宝
    "taobao.com",
    "tmall.com",
    "alicdn.com",
    "aliyun.com",
    "aliyuncs.com",
    // 京东
    "jd.com",
    "360buyimg.com",
    "jdstatic.com",
    // B 站
    "bilibili.com",
    "bilivideo.com",
    "bilivideo.cn",
    "b23.tv",
    // 抖音 / 字节核心
    "douyin.com",
    "douyincdn.com",
    "douyinvod.com",
    "douyinpic.com",
    "douyinstatic.com",
    "iesdouyin.com",
    "snssdk.com",
    "amemv.com",
    "pstatp.com",
    "byteimg.com",
    "bytedance.com",
    "bytedance.net",
    "bytecdn.cn",
    "toutiao.com",
    "toutiaoimg.com",
    "toutiaostatic.com",
    "ixigua.com",
    "zijieapi.com",
    "feelgood.cn",
    "douyinliving.com",
    // 知乎 / 网易 / 新浪
    "zhihu.com",
    "zhimg.com",
    "163.com",
    "netease.com",
    "weibo.com",
    "weibo.cn",
    "sinaimg.cn",
    // 百度
    "baidu.com",
    "bdstatic.com",
    "baidupcs.com",
    // 国内 CDN / 长尾服务（geosite 收录不全，漏判会走代理）
    "szbdyd.com",
    "zjcdn.com",
    "cdntips.net",
    "123pan.com",
    "vzuu.com",
    "pddpic.com",
    "dbankcdn.com",
    "hdslb.com"
  ];
  let adWhitelist = [
    // "example-ads.com",
  ];
  let customRouteGroups = [
    { name: "\u{1F3AF} YouTube \u5206\u6D41", domains: [
      "youtube.com",
      "youtu.be",
      "googlevideo.com",
      "ytimg.com",
      "ggpht.com",
      "youtube-nocookie.com",
      "yt.be",
      "ytstatic.com",
      "youtubei.googleapis.com",
      // YouTube API，不属于 youtube.com
      "yt3.ggpht.com",
      "yt4.ggpht.com"
    ] },
    // 注意：不要把 googleapis.com 整域加进分流组，各子域名归属不同
    // （youtubei 走 YouTube 组、generativelanguage 走 AI 组），保持子域名单独归组
    { name: "\u{1F3AF} Google \u5206\u6D41", domains: [
      "google.com",
      "gstatic.com",
      "googleusercontent.com"
    ] },
    { name: "\u{1F3AF} PikPak \u5206\u6D41", domains: [
      "mypikpak.com",
      "mypikpak.net",
      "pikpakdrive.com",
      "pikpak.me"
    ] },
    // 注意：下面两组组名被规则区的 GEOSITE/IP 规则引用，改名会使兜底规则自动失效；
    // 整组删掉也可以，兜底规则会随之消失，不会留悬空引用
    { name: "\u{1F3AF} Telegram \u5206\u6D41", domains: [
      "t.me",
      "tdesktop.com",
      "telegra.ph",
      "telegram.me",
      "telegram.org",
      "telesco.pe"
    ] },
    { name: "\u{1F3AF} GitHub \u5206\u6D41", domains: [
      "github.com",
      "githubusercontent.com",
      "github.io",
      "githubassets.com",
      "ghcr.io"
    ] }
    // { name: "🎯 自定义分流 2", domains: [
    // 以后需要时加，例如：
    // "example.com",
    // ] },
  ];
  let aiDomainList = [
    // OpenAI / ChatGPT / Sora
    "openai.com",
    "chatgpt.com",
    "oaistatic.com",
    "oaiusercontent.com",
    "sora.com",
    // Anthropic / Claude
    "anthropic.com",
    "claude.ai",
    "claude.com",
    "claudeusercontent.com",
    "anthropicusercontent.com",
    // Google Gemini / AI Studio / NotebookLM
    "gemini.google.com",
    "aistudio.google.com",
    "generativelanguage.googleapis.com",
    "ai.google.dev",
    "makersuite.google.com",
    "notebooklm.google.com",
    // Meta Muse
    "muse.ai",
    "meta.ai",
    "metaaivm.com",
    "metaaiusercontent.com",
    // xAI Grok
    "x.ai",
    "grok.com",
    // Microsoft Copilot
    "copilot.microsoft.com",
    "githubcopilot.com",
    // 其他 AI
    "perplexity.ai",
    "pplx.ai",
    "mistral.ai",
    "poe.com",
    "character.ai",
    "huggingface.co",
    "replicate.com",
    "openrouter.ai",
    "groq.com",
    "cohere.com",
    "cursor.com",
    "cursor.sh",
    "codeium.com"
    // 新 AI 域名加在这里，例如：
    // "newai.com",
  ];
  let streamDomainList = [
    // X / Twitter
    "x.com",
    "twitter.com",
    "t.co",
    "twimg.com",
    "pscp.tv",
    // YouTube（已被 YouTube 分流组先命中，这里作兜底：删掉该组后仍走流媒体）
    "youtube.com",
    "youtu.be",
    "googlevideo.com",
    "ytimg.com",
    "ggpht.com"
    // 新流媒体域名加在这里，例如：
    // "netflix.com", "disneyplus.com",
  ];
  let regions = [
    { group: "\u{1F1ED}\u{1F1F0} \u9999\u6E2F\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1ED}\u{1F1F0} \u9999\u6E2F - \u81EA\u52A8\u6D4B\u901F", kw: ["\u9999\u6E2F", "HK", "Hong Kong", "HongKong"] },
    { group: "\u{1F1F9}\u{1F1FC} \u53F0\u6E7E\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1F9}\u{1F1FC} \u53F0\u6E7E - \u81EA\u52A8\u6D4B\u901F", kw: ["\u53F0\u6E7E", "TW", "Taiwan", "Taipei", "\u65B0\u5317", "\u5F70\u5316"] },
    { group: "\u{1F1FA}\u{1F1F8} \u7F8E\u56FD\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1FA}\u{1F1F8} \u7F8E\u56FD - \u81EA\u52A8\u6D4B\u901F", kw: ["\u7F8E\u56FD", "US", "United States", "America", "Los Angeles", "San Jose", "Seattle", "Dallas", "Chicago", "New York", "Silicon", "\u51E4\u51F0\u57CE", "\u5723\u4F55\u585E", "\u6D1B\u6749\u77F6", "\u897F\u96C5\u56FE"] },
    { group: "\u{1F1E9}\u{1F1EA} \u5FB7\u56FD\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1E9}\u{1F1EA} \u5FB7\u56FD - \u81EA\u52A8\u6D4B\u901F", kw: ["\u5FB7\u56FD", "DE", "Germany", "Frankfurt", "\u6CD5\u5170\u514B\u798F"] },
    { group: "\u{1F1EF}\u{1F1F5} \u65E5\u672C\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1EF}\u{1F1F5} \u65E5\u672C - \u81EA\u52A8\u6D4B\u901F", kw: ["\u65E5\u672C", "JP", "Japan", "Tokyo", "Osaka", "\u4E1C\u4EAC", "\u5927\u962A"] },
    { group: "\u{1F1F8}\u{1F1EC} \u65B0\u52A0\u5761\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1F8}\u{1F1EC} \u65B0\u52A0\u5761 - \u81EA\u52A8\u6D4B\u901F", kw: ["\u65B0\u52A0\u5761", "SG", "Singapore", "\u72EE\u57CE"] }
    // 新地区加在这里，例如：
    // { group: "🇰🇷 韩国节点", speed: "⚡️ 🇰🇷 韩国 - 自动测速", kw: ["韩国", "KR", "Korea", "Seoul", "首尔"] },
  ];
  let options = {
    ipv6: true,
    // IPv6 总开关：false 时全局/DNS/TUN/fake-ip 的 v6 全部关闭（本地无 v6 时可关，省电防直连 v6 目标卡住）
    ipVersion: "ipv4-prefer",
    // 节点连接 IP 版本：ipv4-prefer / ipv6-prefer / ipv4 / ipv6 / dual
    tunStack: "mips",
    // TUN 协议栈：mips / mixed / system / gvisor
    tunMtu: 1500,
    // TUN MTU，9000 吞吐略好但耗电/兼容性取舍，默认 1500
    tcpConcurrent: true,
    // TCP 并发连接，true 更快但费电
    healthInterval: 900,
    // 健康检查间隔（秒），越大越省电、故障发现越慢
    healthLazy: true,
    // true=组内无流量时不探测（省电）
    urlTestTolerance: 50,
    // 自动测速容差（ms）
    generalTestUrl: "http://www.gstatic.com/generate_204",
    // AI 探测端点：注意对机房 IP 可能返回 403，探测失败不完全等价于 AI 不可用
    aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",
    geoUpdateInterval: 168,
    // geo 数据更新间隔（小时）
    ruleSetInterval: 86400
    // 规则集更新间隔（秒）
  };
  let dnsServers = {
    // 海外 DoH（经 DNS 策略组代理查询，#DNS 后缀脚本自动加，不要自己写）
    overseas: ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"],
    // 国内 DoH（加密解析国内域名；末尾 IP 形式兜底，bootstrap 双挂时仍可加密）
    cnDoh: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query", "https://223.5.5.5/dns-query"],
    // bootstrap 明文 DNS：仅用于解析 DoH 服务器自身域名，必须是 IP
    bootstrap: ["223.5.5.5", "119.29.29.29"]
  };
  let ruleProviders = [
    { name: "ADS", type: "geosite", file: "category-ads-all" },
    { name: "AI", type: "geosite", file: "category-ai-!cn" },
    { name: "STREAM", type: "geosite", file: "category-media" },
    { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },
    { name: "CN_IP", type: "geoip", file: "cn" }
  ];
  let streamProbeGroups = [
    { name: "\u{1F3A5} Netflix\u81EA\u52A8", url: "https://www.netflix.com/favicon.ico" },
    { name: "\u{1F3A5} Disney\u81EA\u52A8", url: "https://www.disneyplus.com/favicon.ico" }
    // { name: "🎥 HBO自动", url: "https://www.max.com/favicon.ico" },
  ];
  let aiScoreRules = [
    [100, /静态\s*(住宅|家宽)|static\s*residential/i],
    [80, /住宅|家宽|宽带|家庭宽带|residential|星链|starlink/i],
    [60, /(^|[^a-z])(comcast|xfinity|verizon|spectrum|charter|cox|frontier|centurylink|optimum|softbank|biglobe|hinet|chunghwa|seednet|singtel|starhub|unifi|maxis|telstra|optus|rogers|telus|shaw|virginmedia|talktalk|telekom|movistar|kpn|ziggo|telenor|telia|elisa)([^a-z]|$)/i],
    [40, /原生|native|(^|[^a-z])isp([^a-z]|$)/i],
    [20, /专线|iepl|iplc/i],
    [-80, /机房|数据中心|广播|datacenter|data\s*center|hosting|broadcast|(^|[^a-z])(vultr|digitalocean|linode|hetzner|ovh|amazonaws|azure|oraclecloud|aliyun|tencentcloud|bandwagon|dmit|racknerd|buyvm|hostdare|leaseweb|contabo|netcup|scaleway|upcloud|kamatera|hostinger|psychz|quadranet|colocrossing|sharktech|vps|cloud)([^a-z]|$)/i]
  ];
  let aiHardExcludeKw = ["\u9999\u6E2F", "HK", "Hong Kong", "HongKong", "\u6FB3\u95E8", "Macau", "\u4FC4\u7F57\u65AF", "RU", "Russia"];
  let aiSoftExcludeKw = ["\u4E2D\u56FD", "China", "CN", "\u56DE\u56FD", "Domestic"];
  let aiPriorityRegions = ["\u7F8E\u56FD", "\u65E5\u672C", "\u65B0\u52A0\u5761", "\u53F0\u6E7E", "\u5FB7\u56FD"];
  let infoNodeKeywords = {
    substring: ["\u5269\u4F59\u6D41\u91CF", "\u5957\u9910\u5230\u671F", "\u8DDD\u79BB\u4E0B\u6B21", "expire", "traffic"],
    ambiguous: ["\u5B98\u7F51", "\u5730\u5740", "\u91CD\u7F6E", "\u8FC7\u671F", "\u7EF4\u62A4", "\u6545\u969C", "\u4E0B\u7EBF", "\u6D4B\u8BD5"]
  };
  let fakeIpWhitelist = ["push.apple.com", "mijia.iot.mi.com"];
  let dohBlockList = [
    "dns.google",
    "cloudflare-dns.com",
    "chrome.cloudflare-dns.com",
    "mozilla.cloudflare-dns.com",
    "security.cloudflare-dns.com",
    "family.cloudflare-dns.com",
    "one.one.one.one",
    "dns.quad9.net",
    "dns9.quad9.net",
    "dns10.quad9.net",
    "dns11.quad9.net",
    "doh.opendns.com",
    "dns.adguard-dns.com",
    "unfiltered.adguard-dns.com",
    "family.adguard-dns.com",
    "doh.cleanbrowsing.org",
    "dns.nextdns.io",
    "dns.controld.com",
    "doh.libredns.gr"
  ];
  let stunDomainList = [
    "stun.l.google.com",
    "stun1.l.google.com",
    "stun2.l.google.com",
    "stun3.l.google.com",
    "stun4.l.google.com",
    "stun.cloudflare.com"
  ];
  {
    const d = {
      ipv6: true,
      ipVersion: "ipv4-prefer",
      tunStack: "mips",
      tunMtu: 1500,
      tcpConcurrent: true,
      healthInterval: 900,
      healthLazy: true,
      urlTestTolerance: 50,
      generalTestUrl: "http://www.gstatic.com/generate_204",
      aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",
      geoUpdateInterval: 168,
      ruleSetInterval: 86400
    };
    options = options && typeof options === "object" ? options : {};
    for (const k of Object.keys(d)) if (options[k] === void 0) options[k] = d[k];
    if (!["ipv4-prefer", "ipv6-prefer", "ipv4", "ipv6", "dual"].includes(options.ipVersion)) options.ipVersion = d.ipVersion;
    if (!["mips", "mixed", "system", "gvisor"].includes(options.tunStack)) options.tunStack = d.tunStack;
    for (const k of ["tunMtu", "healthInterval", "urlTestTolerance", "geoUpdateInterval", "ruleSetInterval"]) {
      const n = Number(options[k]);
      options[k] = Number.isFinite(n) && n > 0 ? n : d[k];
    }
    for (const k of ["ipv6", "tcpConcurrent", "healthLazy"])
      if (typeof options[k] !== "boolean") options[k] = d[k];
    for (const k of ["generalTestUrl", "aiTestUrl"])
      if (typeof options[k] !== "string" || !/^https?:\/\//.test(options[k])) options[k] = d[k];
    const strList = (v, fb) => Array.isArray(v) && v.some((x) => typeof x === "string" && x.trim()) ? v.filter((x) => typeof x === "string" && x.trim()) : fb;
    dnsServers = dnsServers && typeof dnsServers === "object" ? dnsServers : {};
    const cleanDoH = (list, fb) => {
      const cleaned = strList(list, fb).map((x) => x.trim().replace(/#.*$/, "")).filter((x) => /^https?:\/\/[^\s]+$/.test(x));
      return cleaned.length ? cleaned : fb;
    };
    dnsServers.overseas = cleanDoH(dnsServers.overseas, ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"]);
    dnsServers.cnDoh = cleanDoH(dnsServers.cnDoh, ["https://dns.alidns.com/dns-query"]);
    const isIpLiteral = (x) => /^(\d{1,3}\.){3}\d{1,3}$/.test(x) || /^[0-9a-f]*:[0-9a-f:]+$/i.test(x);
    dnsServers.bootstrap = strList(dnsServers.bootstrap, ["223.5.5.5"]).filter(isIpLiteral);
    if (!dnsServers.bootstrap.length) dnsServers.bootstrap = ["223.5.5.5"];
    regions = (Array.isArray(regions) ? regions : []).map((r) => r && { ...r, kw: Array.isArray(r.kw) ? r.kw.filter((k) => typeof k === "string" && k.trim()) : [] }).filter((r) => r && typeof r.group === "string" && r.group.trim() && typeof r.speed === "string" && r.speed.trim() && r.kw.length);
    streamProbeGroups = (Array.isArray(streamProbeGroups) ? streamProbeGroups : []).filter((g) => g && typeof g.name === "string" && g.name.trim() && !/[,\r\n]/.test(g.name) && typeof g.url === "string" && /^https?:\/\//.test(g.url));
    aiScoreRules = (Array.isArray(aiScoreRules) ? aiScoreRules : []).filter((r) => Array.isArray(r) && typeof r[0] === "number" && r[1] instanceof RegExp && !r[1].global && !r[1].sticky);
    aiHardExcludeKw = strList(aiHardExcludeKw, []);
    aiSoftExcludeKw = strList(aiSoftExcludeKw, []);
    aiPriorityRegions = strList(aiPriorityRegions, []);
    infoNodeKeywords = infoNodeKeywords && typeof infoNodeKeywords === "object" ? infoNodeKeywords : {};
    infoNodeKeywords.substring = strList(infoNodeKeywords.substring, []);
    infoNodeKeywords.ambiguous = strList(infoNodeKeywords.ambiguous, []);
    const requiredProviders = [
      { name: "ADS", type: "geosite", file: "category-ads-all" },
      { name: "AI", type: "geosite", file: "category-ai-!cn" },
      { name: "STREAM", type: "geosite", file: "category-media" },
      { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },
      { name: "CN_IP", type: "geoip", file: "cn" }
    ];
    const seenProvider = /* @__PURE__ */ new Set();
    ruleProviders = (Array.isArray(ruleProviders) ? ruleProviders : []).filter((r) => {
      if (!r || typeof r.name !== "string" || !r.name.trim() || typeof r.file !== "string" || !r.file.trim()) return false;
      if (seenProvider.has(r.name)) return false;
      seenProvider.add(r.name);
      return true;
    });
    requiredProviders.forEach((r) => {
      if (!seenProvider.has(r.name)) ruleProviders.push(r);
    });
  }
  const builtinPolicies = ["DIRECT", "REJECT", "PASS"];
  const coreFixedNames = [
    "DNS",
    "\u{1F30D} \u603B\u51FA\u53E3",
    "\u{1F44B} \u624B\u52A8\u5207\u6362",
    "\u{1F517} \u94FE\u5F0F\u843D\u5730",
    "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C",
    "\u{1F680} \u94FE\u5F0F\u524D\u7F6E",
    "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9",
    "\u{1F52F} \u6545\u969C\u8F6C\u79FB",
    "\u{1F3AC} \u89C6\u9891\u5E7F\u544A",
    "\u{1F3A5} \u6D41\u5A92\u4F53",
    "\u{1F916} AI \u81EA\u52A8\u964D\u7EA7",
    "\u{1F916} \u667A\u80FD AI",
    "\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C",
    "\u{1F310} \u5176\u4ED6\u5730\u533A",
    "\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F"
  ];
  {
    const coreFixed = new Set(coreFixedNames);
    const regionNames = new Set(regions.flatMap((r) => [r.group, r.speed]));
    const seenProbe = /* @__PURE__ */ new Set();
    streamProbeGroups = streamProbeGroups.filter((g) => {
      if (builtinPolicies.includes(g.name) || coreFixed.has(g.name) || regionNames.has(g.name) || seenProbe.has(g.name)) return false;
      seenProbe.add(g.name);
      return true;
    });
    const seenRegion = /* @__PURE__ */ new Set([...builtinPolicies, ...coreFixedNames, ...streamProbeGroups.map((g) => g.name)]);
    regions = regions.filter((r) => {
      if (seenRegion.has(r.group) || seenRegion.has(r.speed) || r.group === r.speed) return false;
      seenRegion.add(r.group);
      seenRegion.add(r.speed);
      return true;
    });
  }
  const fixedGroupNames = [...coreFixedNames, ...streamProbeGroups.map((g) => g.name)];
  const normalizeDomain = (d) => {
    if (typeof d !== "string") return null;
    const s = d.trim().toLowerCase().replace(/^(\+\.|\*\.)/, "").replace(/\.$/, "");
    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s) ? s : null;
  };
  const sanitizeDomains = (list, exclude) => [...new Set(
    (Array.isArray(list) ? list : []).map(normalizeDomain).filter((d) => d && !exclude.has(d))
  )];
  customDirectList = sanitizeDomains(customDirectList, /* @__PURE__ */ new Set());
  adWhitelist = sanitizeDomains(adWhitelist, /* @__PURE__ */ new Set());
  aiDomainList = sanitizeDomains(aiDomainList, new Set(customDirectList));
  streamDomainList = sanitizeDomains(streamDomainList, /* @__PURE__ */ new Set([...customDirectList, ...aiDomainList]));
  fakeIpWhitelist = sanitizeDomains(fakeIpWhitelist, /* @__PURE__ */ new Set());
  dohBlockList = sanitizeDomains(dohBlockList, /* @__PURE__ */ new Set());
  stunDomainList = sanitizeDomains(stunDomainList, /* @__PURE__ */ new Set());
  {
    const seenDomains = /* @__PURE__ */ new Set([...customDirectList, ...aiDomainList]);
    const seenGroupNames = /* @__PURE__ */ new Set([
      ...builtinPolicies,
      ...fixedGroupNames,
      ...regions.flatMap((r) => [r.group, r.speed])
    ]);
    customRouteGroups = (Array.isArray(customRouteGroups) ? customRouteGroups : []).filter((g) => {
      if (!g || typeof g.name !== "string") return false;
      const name = g.name.trim();
      if (!name || /[,\r\n]/.test(name) || seenGroupNames.has(name)) return false;
      seenGroupNames.add(name);
      return true;
    }).map((g) => {
      const domains = sanitizeDomains(g.domains, seenDomains);
      domains.forEach((d) => seenDomains.add(d));
      return { name: g.name.trim(), domains };
    });
  }
  fixedGroupNames.push(...customRouteGroups.map((g) => g.name));
  const boundaryPatterns = {
    us: "us(?:a)?",
    de: "de(?:u)?",
    hk: "hk(?:g)?",
    tw: "tw(?:n)?",
    jp: "jp(?:n)?",
    sg: "sg(?:p)?",
    ru: "ru(?:s)?",
    cn: "cn(?![- ]?2)",
    isp: "isp"
  };
  const regexCache = /* @__PURE__ */ new Map();
  const lowerCache = /* @__PURE__ */ new Map();
  const matchKeywords = (name, kws) => kws.some((k) => {
    const lower = k.toLowerCase();
    let re = regexCache.get(lower);
    if (re === void 0) {
      const b = boundaryPatterns[lower];
      re = b ? new RegExp("(^|[^a-z])" + b + "($|[^a-z])", "i") : null;
      regexCache.set(lower, re);
    }
    if (re) return re.test(name);
    let nameLower = lowerCache.get(name);
    if (nameLower === void 0) {
      nameLower = name.toLowerCase();
      lowerCache.set(name, nameLower);
    }
    return nameLower.includes(lower);
  });
  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];
  const infoSubstring = infoNodeKeywords.substring;
  const infoAmbiguous = infoNodeKeywords.ambiguous;
  const isInfoNode = (name) => {
    const lower = name.toLowerCase();
    if (infoSubstring.some((k) => lower.includes(k))) return true;
    const trimmed = name.trim();
    return infoAmbiguous.some(
      (k) => trimmed === k || trimmed.startsWith(k) && "\uFF1A: 	-|/\xB7\u3010[\uFF08(".includes(trimmed[k.length]) || name.includes(k + "\uFF1A") || name.includes(k + ":")
    );
  };
  const validProxies = rawProxies.filter(
    (p) => p && !Array.isArray(p) && typeof p.name === "string" && p.name.trim() && typeof p.type === "string" && p.type.trim() && !isInfoNode(p.name)
  ).map((p) => ({ ...p }));
  const tagProtocol = (p) => {
    if (!p.type) return p.name;
    const base = p.name.replace(/\s+#\d+$/, "");
    return base.endsWith(`[${p.type}]`) ? p.name : `${base} [${p.type}]${p.name.slice(base.length)}`;
  };
  const relayNodes = [], normalNodes = [], existingTransit = [];
  const usedNames = /* @__PURE__ */ new Set([...builtinPolicies, ...fixedGroupNames, ...regions.flatMap((r) => [r.group, r.speed])]);
  const makeUnique = (n) => {
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
    let i = 2;
    while (usedNames.has(n + " #" + i)) i++;
    const final = n + " #" + i;
    usedNames.add(final);
    return final;
  };
  const relayMarker = /链式代理|链式落地/;
  const renameMap = /* @__PURE__ */ new Map();
  const oldNameCount = /* @__PURE__ */ new Map();
  validProxies.forEach((p) => {
    const n = p.name.trim();
    oldNameCount.set(n, (oldNameCount.get(n) || 0) + 1);
  });
  validProxies.forEach((p) => {
    p["ip-version"] = options.ipVersion;
    if (p["udp"] === void 0) p["udp"] = true;
    const oldName = p.name.trim();
    p.name = oldName;
    if (p.name.startsWith("\u{1F500} \u4E2D\u8F6C - ") && p["dialer-proxy"]) {
      p.name = makeUnique(p.name);
      existingTransit.push(p.name);
      if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);
      return;
    }
    const isRelayByName = relayMarker.test(p.name);
    if (isRelayByName || p["dialer-proxy"]) {
      let cleanName = p.name;
      ["\u94FE\u5F0F\u4EE3\u7406 - ", "\u94FE\u5F0F\u843D\u5730 - ", "\u843D\u5730 - "].forEach((pre) => {
        if (cleanName.includes(pre)) cleanName = cleanName.split(pre).pop();
      });
      cleanName = cleanName.replace("\u624B\u52A8\u8282\u70B9 - ", "");
      p.name = makeUnique("\u{1F517} \u94FE\u5F0F\u843D\u5730 - " + tagProtocol({ ...p, name: cleanName.trim() }));
      if (!isRelayByName && p["dialer-proxy"]) {
        p._originalDialer = p["dialer-proxy"];
      } else {
        p["dialer-proxy"] = "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C";
      }
      relayNodes.push(p.name);
    } else {
      p.name = makeUnique(tagProtocol(p));
      normalNodes.push(p.name);
    }
    if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);
  });
  const relaySet = new Set(relayNodes);
  const activeRegionNames = regions.filter((r) => normalNodes.some((n) => matchKeywords(n, r.kw))).flatMap((r) => [r.group, r.speed]);
  const validGroupSet = /* @__PURE__ */ new Set([
    "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9",
    "\u{1F52F} \u6545\u969C\u8F6C\u79FB",
    "\u{1F680} \u94FE\u5F0F\u524D\u7F6E",
    "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C",
    ...activeRegionNames
  ]);
  if (normalNodes.some((n) => !matchKeywords(n, regions.flatMap((r) => r.kw)))) {
    validGroupSet.add("\u{1F310} \u5176\u4ED6\u5730\u533A");
    validGroupSet.add("\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F");
  }
  validProxies.forEach((p) => {
    if (p._originalDialer !== void 0) {
      const origDialer = typeof p._originalDialer === "string" ? p._originalDialer.trim() : p._originalDialer;
      const mapped = renameMap.get(origDialer);
      p["dialer-proxy"] = origDialer === "DIRECT" ? "DIRECT" : validGroupSet.has(origDialer) ? origDialer : mapped && mapped !== p.name && !relaySet.has(mapped) ? mapped : "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C";
      delete p._originalDialer;
    }
  });
  const transitNodes = [...existingTransit];
  if (relayNodes.length) {
    const byName = new Map(validProxies.map((p) => [p.name, p]));
    normalNodes.forEach((name) => {
      if (existingTransit.includes("\u{1F500} \u4E2D\u8F6C - " + name)) return;
      const src = byName.get(name);
      if (!src) return;
      const clone = { ...src, name: makeUnique("\u{1F500} \u4E2D\u8F6C - " + name), "dialer-proxy": "\u{1F680} \u94FE\u5F0F\u524D\u7F6E" };
      delete clone._originalDialer;
      transitNodes.push(clone.name);
      validProxies.push(clone);
    });
  }
  config.proxies = validProxies;
  const allNormal = normalNodes.length ? normalNodes : ["DIRECT"];
  const hasRelay = relayNodes.length > 0;
  const hasUdpNodes = validProxies.some((p) => ["hysteria", "hysteria2", "tuic"].includes(String(p.type || "").toLowerCase()));
  const generalTestUrl = options.generalTestUrl;
  const aiTestUrl = options.aiTestUrl;
  const builtinSet = new Set(builtinPolicies);
  const dedupe = (arr) => [...new Set(arr)];
  const createSelectGroup = (name, proxies) => ({ name, type: "select", proxies: dedupe(proxies), "interrupt-exist-connections": false });
  const createTestGroup = (name, type2, proxies, hidden = false, customUrl = generalTestUrl, extra = {}) => {
    proxies = dedupe(proxies);
    if (!proxies.length) proxies = ["DIRECT"];
    if (proxies.every((p) => builtinSet.has(p))) {
      return { name, type: "select", proxies, hidden, "interrupt-exist-connections": false };
    }
    return {
      name,
      type: type2,
      proxies,
      hidden,
      url: customUrl,
      interval: options.healthInterval,
      lazy: options.healthLazy,
      "expected-status": "200-299",
      ...type2 === "url-test" ? { tolerance: options.urlTestTolerance } : {},
      "interrupt-exist-connections": false,
      ...extra
    };
  };
  const activeRegionGroups = [], regionGroupObjects = [], allKnownKw = [];
  const hasNormalNodes = normalNodes.length > 0;
  regions.forEach(({ group, speed, kw }) => {
    allKnownKw.push(...kw);
    const matched = hasNormalNodes ? allNormal.filter((n) => matchKeywords(n, kw)) : [];
    if (matched.length) {
      activeRegionGroups.push(group);
      regionGroupObjects.push(createSelectGroup(group, [speed, ...matched]));
      regionGroupObjects.push(createTestGroup(speed, "url-test", matched, true));
    }
  });
  const otherNodes = hasNormalNodes ? allNormal.filter((n) => !matchKeywords(n, allKnownKw)) : [];
  if (otherNodes.length) {
    activeRegionGroups.push("\u{1F310} \u5176\u4ED6\u5730\u533A");
    regionGroupObjects.push(createSelectGroup("\u{1F310} \u5176\u4ED6\u5730\u533A", ["\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F", ...otherNodes]));
    regionGroupObjects.push(createTestGroup("\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F", "url-test", otherNodes, true));
  }
  const aiServerByName = new Map(validProxies.map((p) => [p.name, String(p.server || "")]));
  const aiQualityScore = (name) => {
    const haystack = name + " " + (aiServerByName.get(name) || "");
    let score = 0;
    for (const [points, re] of aiScoreRules) if (re.test(haystack)) score += points;
    return score;
  };
  const regionKw = (g) => (regions.find((r) => r.group.includes(g)) || { kw: [] }).kw;
  const aiPriorityOrder = aiPriorityRegions.map(regionKw).filter((kws) => kws.length);
  const getAiRank = (name) => {
    const idx = aiPriorityOrder.findIndex((kws) => matchKeywords(name, kws));
    return idx === -1 ? 99 : idx;
  };
  const byQuality = (arr) => {
    const scores = new Map(arr.map((n) => [n, aiQualityScore(n)]));
    const ranks = new Map(arr.map((n) => [n, getAiRank(n)]));
    return [...arr].sort((a, b) => scores.get(b) - scores.get(a) || ranks.get(a) - ranks.get(b) || a.localeCompare(b));
  };
  const taiwanKw = ["\u53F0\u6E7E", "TW", "Taiwan", "Taipei"];
  const aiCandidateNodes = [...relayNodes, ...allNormal].filter((n) => {
    if (matchKeywords(n, aiHardExcludeKw)) return false;
    if (matchKeywords(n, taiwanKw)) return true;
    return !matchKeywords(n, aiSoftExcludeKw);
  });
  const aiPool = aiCandidateNodes.length ? aiCandidateNodes : [...relayNodes, ...allNormal];
  const aiCascadeName = "\u{1F916} AI \u81EA\u52A8\u964D\u7EA7";
  const aiCascadeGroup = createTestGroup(
    aiCascadeName,
    "fallback",
    byQuality(aiPool),
    true,
    aiTestUrl,
    { "max-failed-times": 3, interval: options.healthInterval, lazy: options.healthLazy }
  );
  config["mode"] = "rule";
  config["log-level"] = "warning";
  config["ipv6"] = options.ipv6;
  config["tcp-concurrent"] = options.tcpConcurrent;
  config["unified-delay"] = true;
  config["find-process-mode"] = "off";
  config["global-client-fingerprint"] = "chrome";
  config["allow-lan"] = false;
  delete config["bind-address"];
  {
    const ec = typeof config["external-controller"] === "string" ? config["external-controller"].trim() : "";
    const m = ec.match(/^(?:\[([^\]]+)\]|([^:]*))(?::(\d{1,5}))?$/);
    const host = m ? m[1] || m[2] || "" : "";
    const portOk = !!(m && m[3] && +m[3] >= 1 && +m[3] <= 65535);
    const port = portOk ? m[3] : "9090";
    const hostOk = ["127.0.0.1", "localhost", "::1"].includes(host.toLowerCase());
    if (!hostOk || !portOk) config["external-controller"] = "127.0.0.1:" + port;
    const ect = typeof config["external-controller-tls"] === "string" ? config["external-controller-tls"].trim() : "";
    const ectm = ect.match(/^(127\.0\.0\.1|localhost|\[::1\])(?::(\d{1,5}))?$/i);
    if (ect && !(ectm && ectm[2] && +ectm[2] >= 1 && +ectm[2] <= 65535)) {
      delete config["external-controller-tls"];
    }
  }
  config["profile"] = Object.assign({}, config.profile, { "store-selected": true, "store-fake-ip": true });
  config["tun"] = Object.assign({}, config.tun, {
    enable: true,
    stack: options.tunStack,
    mtu: options.tunMtu,
    "auto-route": true,
    "auto-redirect": true,
    // 仅 Linux/OpenWrt 生效，其他平台忽略
    "auto-detect-interface": true,
    "strict-route": true,
    "dns-hijack": ["any:53", "tcp://any:53"],
    // 完全锥形 NAT，游戏联机/语音/P2P 打洞友好
    "endpoint-independent-nat": true,
    "inet4-address": ["172.19.0.1/30"],
    ...options.ipv6 ? { "inet6-address": ["fdfe:dcba:9876::1/126"] } : {},
    "route-address": options.ipv6 ? ["0.0.0.0/1", "128.0.0.0/1", "::/1", "8000::/1"] : ["0.0.0.0/1", "128.0.0.0/1"]
  });
  if (!options.ipv6) delete config["tun"]["inet6-address"];
  const geoxBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/";
  config["geox-url"] = {
    geoip: geoxBase + "geoip.dat",
    geosite: geoxBase + "geosite.dat",
    mmdb: geoxBase + "country.mmdb"
  };
  config["geo-auto-update"] = true;
  config["geo-update-interval"] = options.geoUpdateInterval;
  config["sniffer"] = {
    enable: true,
    "force-dns-mapping": false,
    "parse-pure-ip": true,
    "override-destination": false,
    // 开启 HTTP/TLS 嗅探提取域名供规则匹配，目标 IP 交由顶层 override-destination: false 统一保护
    sniff: {
      TLS: { ports: [443, 8443] },
      HTTP: { ports: [80, "8080-8880"] },
      // 有 UDP 系节点时 QUIC 不拦截，嗅探 QUIC 域名供规则匹配；无 UDP 节点时 QUIC 已被规则丢弃无需嗅探
      ...hasUdpNodes ? { QUIC: { ports: [443] } } : {}
    },
    "skip-domain": [...fakeIpWhitelist.map((d) => "+." + d), ...customDirectList.map((d) => "+." + d)],
    "skip-dst-address": [
      "127.0.0.0/8",
      "10.0.0.0/8",
      "172.16.0.0/12",
      "192.168.0.0/16",
      "169.254.0.0/16",
      "100.64.0.0/10",
      "0.0.0.0/8",
      "224.0.0.0/4",
      "::1/128",
      "fc00::/7",
      "fe80::/10",
      "ff00::/8"
    ]
  };
  const overseasDns = [...new Set(dnsServers.overseas.slice(0, 2).map((x) => x + "#DNS"))];
  const cnDns = dnsServers.bootstrap;
  const cnDoh = dnsServers.cnDoh;
  config["dns"] = {
    enable: true,
    ipv6: options.ipv6,
    "prefer-h3": false,
    "cache-algorithm": "arc",
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    // 修复：ipv6 已开启但未设 fake-ip-range6 时 AAAA 不走 fake-ip 映射，补上与 TUN inet6 同段的范围
    ...options.ipv6 ? { "fake-ip-range6": "fdfe:dcba:9876::1/64" } : {},
    "fake-ip-filter-mode": "blacklist",
    "fake-ip-filter": [
      "geosite:private",
      "geosite:category-ntp",
      "*.lan",
      "*.local",
      "localhost",
      "*.arpa",
      "*.cn",
      "geosite:geolocation-cn",
      "geosite:cn",
      ...fakeIpWhitelist.map((d) => "+." + d),
      ...customDirectList.map((d) => "+." + d)
    ],
    "use-hosts": true,
    "use-system-hosts": true,
    "respect-rules": true,
    "default-nameserver": cnDns,
    // 安全优化：节点域名解析只走加密 DoH（含 IP 形式兜底），去掉明文 53 兜底防节点域名泄露给运营商
    "proxy-server-nameserver": cnDoh,
    // 安全修复：直连出口解析也用加密 DoH，不再有明文查询；
    // follow-policy 保持 true：命中下方 policy 的域名优先按 policy 解析
    "direct-nameserver": cnDoh,
    "direct-nameserver-follow-policy": true,
    nameserver: [...overseasDns],
    "nameserver-policy": {
      // 安全修复：私有/内网域名走系统解析，不再发给公网 DoH 泄露内网命名
      "geosite:private": ["system"],
      "geosite:geolocation-cn": cnDoh,
      "geosite:cn": cnDoh,
      ...Object.fromEntries(customDirectList.map((d) => ["+." + d, cnDoh])),
      // 自定义分流域名固定走境外 DoH（经代理、加密）——
      // 即使把某个自定义分流组切到 DIRECT，解析也不会落到国内 DNS（防泄露/防污染）
      ...Object.fromEntries(customRouteGroups.flatMap((g) => g.domains.map((d) => ["+." + d, [...overseasDns]]))),
      // AI 域名固定走境外 DoH，防污染且与 AI 出口一致
      ...Object.fromEntries(aiDomainList.map((d) => ["+." + d, [...overseasDns]])),
      ...Object.fromEntries(streamDomainList.map((d) => ["+." + d, [...overseasDns]])),
      "+.googleapis.com": [...overseasDns],
      "+.gstatic.com": [...overseasDns]
      // "+.netflix.com": ["5.5.5.5#🌍 总出口"],
      // "+.nflxvideo.net": ["5.5.5.5#🌍 总出口"],
      // "+.nflximg.net": ["5.5.5.5#🌍 总出口"],
      // "+.nflxext.com": ["5.5.5.5#🌍 总出口"],
    }
  };
  const aiRegionGroups = activeRegionGroups.filter((g) => !g.includes("\u9999\u6E2F"));
  const relayEntry = hasRelay ? ["\u{1F517} \u94FE\u5F0F\u843D\u5730"] : [];
  const aiSelectList = [
    aiCascadeName,
    "\u{1F44B} \u624B\u52A8\u5207\u6362",
    ...relayEntry,
    ...aiRegionGroups,
    ...aiCandidateNodes.length ? aiCandidateNodes : allNormal
  ];
  const appSelectList = ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"];
  const relayGroups = hasRelay ? [
    createSelectGroup("\u{1F517} \u94FE\u5F0F\u843D\u5730", relayNodes),
    // 中转组默认选前置组=不走中转；选克隆节点则前置→中转→落地
    createSelectGroup("\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C", ["\u{1F680} \u94FE\u5F0F\u524D\u7F6E", ...transitNodes]),
    createSelectGroup("\u{1F680} \u94FE\u5F0F\u524D\u7F6E", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", ...activeRegionGroups, ...normalNodes, "DIRECT"])
  ] : [];
  config["proxy-groups"] = [
    // 安全修复：DNS 组由隐藏 url-test 改为可见 select，默认跟随自动选择；
    // 手动把总出口切到某地区时，可把 DNS 组也切到同一地区，保证 DNS 出口与浏览出口一致
    // 修复：DNS 组补 DIRECT 兜底选项（默认仍跟随自动选择），节点全挂时可手动切直连 DoH 恢复解析
    createSelectGroup("DNS", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", ...activeRegionGroups, ...allNormal, "DIRECT"]),
    createSelectGroup("\u{1F30D} \u603B\u51FA\u53E3", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, "DIRECT"]),
    createSelectGroup("\u{1F44B} \u624B\u52A8\u5207\u6362", [...relayEntry, ...allNormal]),
    ...relayGroups,
    // 自定义分流组：按配置数组自动生成、常驻显示；默认跟随总出口，
    // 每组可独立切成 自动/故障转移/手动/链式落地/地区/单个节点/直连；域名列表为空的组不接管任何流量
    ...customRouteGroups.map(
      (g) => createSelectGroup(g.name, ["\u{1F30D} \u603B\u51FA\u53E3", "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"])
    ),
    createTestGroup("\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "url-test", allNormal, false),
    createTestGroup("\u{1F52F} \u6545\u969C\u8F6C\u79FB", "fallback", allNormal, false),
    // 修复：默认 REJECT，广告拦截开箱即用；想放行广告可手动切 DIRECT
    createSelectGroup("\u{1F3AC} \u89C6\u9891\u5E7F\u544A", ["REJECT", "DIRECT"]),
    // 流媒体解锁探测（省电版）：隐藏 url-test 组，lazy 仅看视频时探测；名单在顶部 streamProbeGroups
    // 状态码判断为近似解锁检测（Disney 403 较准，Netflix 为可达性近似），不保证解锁
    ...streamProbeGroups.map((g) => createTestGroup(
      g.name,
      "url-test",
      [...relayNodes, ...allNormal],
      true,
      g.url,
      { "max-failed-times": 3, lazy: options.healthLazy, tolerance: 100 }
    )),
    createSelectGroup("\u{1F3A5} \u6D41\u5A92\u4F53", [...streamProbeGroups.map((g) => g.name), ...appSelectList]),
    aiCascadeGroup,
    createSelectGroup("\u{1F916} \u667A\u80FD AI", aiSelectList),
    createSelectGroup("\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C", ["\u{1F30D} \u603B\u51FA\u53E3", "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, "DIRECT"]),
    ...regionGroupObjects
  ];
  {
    const providerNames = config["proxy-providers"] && typeof config["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]) : [];
    if (providerNames.length && !validProxies.length) {
      config["proxy-groups"].forEach((g) => {
        const probe = streamProbeGroups.find((p) => p.name === g.name);
        if ([
          "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9",
          "\u{1F52F} \u6545\u969C\u8F6C\u79FB",
          "\u{1F44B} \u624B\u52A8\u5207\u6362",
          "\u{1F30D} \u603B\u51FA\u53E3",
          "DNS",
          "\u{1F3A5} \u6D41\u5A92\u4F53",
          "\u{1F916} \u667A\u80FD AI",
          "\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C"
        ].includes(g.name) || probe || g.name === aiCascadeName || customRouteGroups.some((c) => c.name === g.name)) {
          g.use = providerNames;
          if ((g.name === "\u{1F44B} \u624B\u52A8\u5207\u6362" || g.name === "\u{1F916} \u667A\u80FD AI") && Array.isArray(g.proxies)) {
            g.proxies = g.proxies.filter((x) => x !== "DIRECT");
            if (!g.proxies.length) delete g.proxies;
          }
        }
        if (g.name === "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9" || g.name === "\u{1F52F} \u6545\u969C\u8F6C\u79FB" || probe || g.name === aiCascadeName) {
          g.type = g.name === "\u{1F52F} \u6545\u969C\u8F6C\u79FB" || g.name === aiCascadeName ? "fallback" : "url-test";
          g.url = probe ? probe.url : g.name === aiCascadeName ? aiTestUrl : generalTestUrl;
          g.interval = options.healthInterval;
          g.lazy = options.healthLazy;
          g["expected-status"] = "200-299";
          if (g.type === "url-test") g.tolerance = probe ? 100 : options.urlTestTolerance;
          if (probe || g.name === aiCascadeName) g["max-failed-times"] = 3;
          delete g.proxies;
        }
      });
    }
  }
  const geositeBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/";
  const geoipBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/";
  const mrs = (base, file, behavior) => ({
    type: "http",
    format: "mrs",
    behavior,
    url: base + file + ".mrs",
    path: "./ruleset/" + file + ".mrs",
    interval: options.ruleSetInterval,
    // 规则集经总出口下载，避免 jsdelivr 直连被墙/污染导致更新失败；已有缓存时下载失败不影响现有规则
    proxy: "\u{1F30D} \u603B\u51FA\u53E3"
  });
  config["rule-providers"] = Object.fromEntries(ruleProviders.map((r) => [
    r.name,
    mrs(r.type === "geoip" ? geoipBase : geositeBase, r.file, r.type === "geoip" ? "ipcidr" : "domain")
  ]));
  config["rules"] = [
    // 修复：私网/环回直连排在端口拦截之前，局域网 DoT/STUN/QUIC（如 NAS、本地 DNS）不再被误拦
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve",
    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
    "IP-CIDR6,::1/128,DIRECT,no-resolve",
    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
    "IP-CIDR6,fe80::/10,DIRECT,no-resolve",
    "DOMAIN-SUFFIX,local,DIRECT",
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,home.arpa,DIRECT",
    "DST-PORT,123,DIRECT",
    // NTP 校时直连
    // 安全修复：DoT（853）一并拦截，防止应用自带 DoT 直连绕过本地 DNS
    "DST-PORT,853,REJECT-DROP",
    // QUIC（UDP 443）拦截：仅当订阅全是 TCP 系节点时启用，强制回落 TCP/TLS、分流指纹统一；
    // 订阅含 Hysteria/Hysteria2/TUIC（UDP 系）节点时自动跳过，防止断节点。
    // 不想要 QUIC 拦截时直接删除下面这一行即可
    ...hasUdpNodes ? [] : ["AND,((NETWORK,udp),(DST-PORT,443)),REJECT-DROP"],
    // WebRTC：STUN 端口静默丢弃（REJECT-DROP 不回 ICMP/RST，探测方更难感知代理存在）
    "DST-PORT,3478,REJECT-DROP",
    "DST-PORT,5349,REJECT-DROP",
    "DST-PORT,19302-19309,REJECT-DROP",
    // 域名拦截(冗余保险,覆盖 Google/Cloudflare 常用 STUN)，名单在顶部 stunDomainList
    ...stunDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",REJECT-DROP"),
    "DOMAIN-REGEX,^stun[0-9]*\\.,REJECT-DROP",
    "DOMAIN-REGEX,^turn[0-9]*\\.,REJECT-DROP",
    // 拦截浏览器/应用自带 DoH，强制回落本地 DNS（防 DNS 泄露/绕过分流）；REJECT 快速失败避免等超时
    ...dohBlockList.map((d) => "DOMAIN," + d + ",REJECT"),
    "DOMAIN-SUFFIX,dns.mullvad.net,REJECT",
    // 广告白名单优先放行（防误伤卡视频），其余广告规则排在自定义直连之前
    ...adWhitelist.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),
    "RULE-SET,ADS,\u{1F3AC} \u89C6\u9891\u5E7F\u544A",
    ...customDirectList.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),
    // 国内直连规则提前，避免国内音视频域名被 STREAM 截胡。
    // 用 geolocation-cn（比 cn 收录更全，含国内服务/CDN 长尾）减少漏判走代理。
    // 取舍说明：fake-ip 下末尾 GEOIP,CN,no-resolve 对域名连接基本不生效；
    // 去掉 no-resolve 会让未知域名经境外 DoH 解析，国内 CDN 仍可能判不出且增加延迟，
    // 故保留 no-resolve，漏判域名往 customDirectList 补
    "GEOSITE,geolocation-cn,DIRECT",
    "GEOSITE,cn,DIRECT",
    // 与 geolocation-cn 非严格包含关系，双留防边缘漏判
    "DOMAIN-SUFFIX,cn,DIRECT",
    "RULE-SET,CN_IP,DIRECT,no-resolve",
    // AI 域名列表（顶部 aiDomainList 手动维护）+ AI 规则集兜底
    ...aiDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",\u{1F916} \u667A\u80FD AI"),
    "RULE-SET,AI,\u{1F916} \u667A\u80FD AI",
    // 自定义分流：放在 AI 规则之后、流媒体之前。
    // AI 子域名（gemini/aistudio/notebooklm 等）先被 AI 规则命中，仍走智能 AI；
    // 各分流组按数组顺序生成规则，同一域名出现在多个组时排前的组优先
    ...customRouteGroups.flatMap((g) => g.domains.map((d) => "DOMAIN-SUFFIX," + d + "," + g.name)),
    // 流媒体域名列表（顶部 streamDomainList 手动维护）+ geosite/规则集兜底
    "GEOSITE,twitter,\u{1F3A5} \u6D41\u5A92\u4F53",
    "GEOSITE,youtube,\u{1F3A5} \u6D41\u5A92\u4F53",
    ...streamDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",\u{1F3A5} \u6D41\u5A92\u4F53"),
    "RULE-SET,STREAM,\u{1F3A5} \u6D41\u5A92\u4F53",
    // Telegram/GitHub 兜底规则仅在对应自定义组存在时生成，删组不留悬空引用
    ...customRouteGroups.some((g) => g.name === "\u{1F3AF} Telegram \u5206\u6D41") ? [
      "GEOSITE,telegram,\u{1F3AF} Telegram \u5206\u6D41",
      "RULE-SET,TELEGRAM_IP,\u{1F3AF} Telegram \u5206\u6D41,no-resolve"
    ] : [],
    ...customRouteGroups.some((g) => g.name === "\u{1F3AF} GitHub \u5206\u6D41") ? [
      "GEOSITE,github,\u{1F3AF} GitHub \u5206\u6D41"
    ] : [],
    "GEOIP,CN,DIRECT,no-resolve",
    "MATCH,\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C"
  ];
  return config;
};

// src/index.js
var isPrivateHost = (h) => h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h === "::1";
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (env.TOKEN && url.searchParams.get("token") !== env.TOKEN) {
      return new Response("unauthorized", { status: 401 });
    }
    const subUrl = url.searchParams.get("url") || env.SUB_URL;
    if (!subUrl) return new Response("missing ?url= subscription link", { status: 400 });
    let target;
    try {
      target = new URL(subUrl);
    } catch {
      return new Response("invalid url", { status: 400 });
    }
    if (target.protocol !== "https:" || isPrivateHost(target.hostname)) {
      return new Response("only public https subscription links allowed", { status: 400 });
    }
    const upstream = await fetch(target.toString(), {
      headers: { "User-Agent": "clash.meta" },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    if (!upstream.ok) return new Response("upstream " + upstream.status, { status: 502 });
    let config;
    try {
      config = yaml.load(await upstream.text());
    } catch (e) {
      return new Response("subscription is not valid YAML: " + e.message, { status: 502 });
    }
    const result = main(config);
    const headers = {
      "Content-Type": "text/yaml; charset=utf-8",
      "Profile-Update-Interval": "24",
      "Content-Disposition": 'attachment; filename="mihomo.yaml"'
    };
    const userinfo = upstream.headers.get("subscription-userinfo");
    if (userinfo) headers["Subscription-Userinfo"] = userinfo;
    return new Response(yaml.dump(result, { lineWidth: -1, noRefs: true }), { headers });
  }
};
export {
  index_default as default
};
