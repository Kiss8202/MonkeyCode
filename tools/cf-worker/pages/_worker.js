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
    state.dump = (function() {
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
    })();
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
    let result = (function() {
      let nextLF = string.indexOf("\n");
      nextLF = nextLF !== -1 ? nextLF : string.length;
      lineRe.lastIndex = nextLF;
      return foldLine(string.slice(0, nextLF), width);
    })();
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

// src/override.txt
var override_default = 'const main = (config, profileName) => {\n  // \u4FEE\u590D\uFF1Aconfig \u4E3A null/\u975E\u5BF9\u8C61\u65F6\u4E0D\u518D\u629B\u9519\uFF0C\u9000\u5316\u4E3A\u7A7A\u914D\u7F6E\u7EE7\u7EED\u751F\u6210\n  if (!config || typeof config !== "object" || Array.isArray(config)) config = {};\n  // ================= 0. \u5FEB\u6377\u81EA\u5B9A\u4E49\u533A\uFF1A\u81EA\u5B9A\u4E49\u76F4\u8FDE =================\n  let customDirectList = [\n    // \u56FD\u5185\u5E38\u7528\u670D\u52A1\u515C\u5E95\u76F4\u8FDE\uFF08\u89C4\u5219\u96C6\u6F0F\u7F51\u65F6\u7528\uFF09\n    "deepseek.com",\n    // \u817E\u8BAF / \u5FAE\u4FE1\n    "qq.com", "qpic.cn", "qlogo.cn", "gtimg.com", "servicewechat.com", "tenpay.com",\n    // \u963F\u91CC / \u6DD8\u5B9D\n    "taobao.com", "tmall.com", "alicdn.com", "aliyun.com", "aliyuncs.com",\n    // \u4EAC\u4E1C\n    "jd.com", "360buyimg.com", "jdstatic.com",\n    // B \u7AD9\n    "bilibili.com", "bilivideo.com", "bilivideo.cn", "b23.tv",\n    // \u6296\u97F3 / \u5B57\u8282\u6838\u5FC3\n    "douyin.com", "douyincdn.com", "douyinvod.com", "douyinpic.com", "douyinstatic.com",\n    "iesdouyin.com", "snssdk.com", "amemv.com", "pstatp.com", "byteimg.com",\n    "bytedance.com", "bytedance.net", "bytecdn.cn", "toutiao.com", "toutiaoimg.com",\n    "toutiaostatic.com", "ixigua.com", "zijieapi.com", "feelgood.cn", "douyinliving.com",\n    // \u77E5\u4E4E / \u7F51\u6613 / \u65B0\u6D6A\n    "zhihu.com", "zhimg.com", "163.com", "netease.com", "weibo.com", "weibo.cn", "sinaimg.cn",\n    // \u767E\u5EA6\n    "baidu.com", "bdstatic.com"\n  ];\n  // \u5E7F\u544A\u767D\u540D\u5355\uFF1A\u88AB\u5E7F\u544A\u89C4\u5219\u8BEF\u4F24\u5BFC\u81F4\u89C6\u9891\u5361\u4F4F/\u529F\u80FD\u5F02\u5E38\u7684\u57DF\u540D\u586B\u8FD9\u91CC\uFF0C\u76F4\u8FDE\u653E\u884C\u4E14\u4F18\u5148\u4E8E\u5E7F\u544A\u89C4\u5219\n  let adWhitelist = [\n    // "example-ads.com",\n  ];\n  // ================= \u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u914D\u7F6E\uFF08\u6570\u7EC4\u9A71\u52A8\uFF0C\u53EF\u65E0\u9650\u6269\u5C55\uFF09 =================\n  // \u6BCF\u4E2A\u6761\u76EE = \u4E00\u4E2A\u72EC\u7ACB\u5206\u6D41\u7EC4\uFF1A\u7EC4\u540D + \u57DF\u540D\u5217\u8868\uFF08\u542B\u5168\u90E8\u5B50\u57DF\u540D\uFF09\u3002\n  // \u52A0\u65B0\u7EC4\u53EA\u9700\u6DFB\u4E00\u4E2A { name, domains } \u6761\u76EE\uFF0C\u7B56\u7565\u7EC4 / \u5206\u6D41\u89C4\u5219 / DNS policy / \u7EC4\u540D\u5360\u4F4D\u5168\u81EA\u52A8\u751F\u6210\u3002\n  // \u5404\u7EC4\u9ED8\u8BA4\u8DDF\u968F\u603B\u51FA\u53E3\uFF0C\u5728\u5BA2\u6237\u7AEF\u91CC\u5404\u81EA\u72EC\u7ACB\u5207\u6362\uFF08\u81EA\u52A8/\u624B\u52A8/\u843D\u5730/\u5730\u533A/\u5355\u8282\u70B9/\u76F4\u8FDE\uFF09\uFF0C\u4E92\u4E0D\u5F71\u54CD\u3002\n  // \u6CE8\u610F\uFF1A\n  // 1. \u4E0E AI \u57DF\u540D\u5217\u8868\u91CD\u53E0\u65F6 AI \u4F18\u5148\uFF0C\u4E0E\u6D41\u5A92\u4F53\u5217\u8868\u91CD\u53E0\u65F6\u81EA\u5B9A\u4E49\u7EC4\u4F18\u5148\uFF1B\n  // 2. \u540C\u4E00\u57DF\u540D\u5199\u8FDB\u591A\u4E2A\u7EC4\u65F6\uFF0C\u6392\u5728\u524D\u9762\u7684\u7EC4\u4F18\u5148\uFF1B\n  // 3. \u57DF\u540D\u9ED8\u8BA4\u6309\u5883\u5916\u5904\u7406\uFF08\u56FA\u5B9A\u8D70\u5883\u5916 DoH \u9632\u6C61\u67D3\uFF09\uFF0C\u7EC4\u5185\u5207 DIRECT \u4E5F\u4E0D\u843D\u56FD\u5185 DNS\u3002\n  let customRouteGroups = [\n  { name: "\u{1F3AF} YouTube \u5206\u6D41", domains: [\n    "youtube.com",\n    "youtu.be",\n    "googlevideo.com",\n    "ytimg.com",\n    "ggpht.com",\n    "youtube-nocookie.com",\n    "yt.be",\n    "ytstatic.com",\n    "youtubei.googleapis.com",     // YouTube API\uFF0C\u4E0D\u5C5E\u4E8E youtube.com\n    "yt3.ggpht.com",\n    "yt4.ggpht.com",\n  ] },\n    { name: "\u{1F3AF} GoogLe \u5206\u6D41", domains: [\n      "google.com",\n      "gstatic.com",\n      "googleusercontent.com",\n    ] },\n    { name: "\u{1F3AF} PikPak \u5206\u6D41", domains: [\n      "mypikpak.com", "mypikpak.net", "pikpakdrive.com", "pikpak.me",\n    ] },\n    // \u6CE8\u610F\uFF1A\u4E0B\u9762\u4E24\u7EC4\u7EC4\u540D\u88AB\u89C4\u5219\u533A\u7684 GEOSITE/IP \u89C4\u5219\u5F15\u7528\uFF0C\u4E0D\u8981\u6539\u540D\uFF08\u6539\u540D\u9700\u540C\u6B65\u6539\u89C4\u5219\u533A\uFF09\n    { name: "\u{1F3AF} Telegram \u5206\u6D41", domains: [\n      "t.me", "tdesktop.com", "telegra.ph", "telegram.me", "telegram.org", "telesco.pe",\n    ] },\n    { name: "\u{1F3AF} GitHub \u5206\u6D41", domains: [\n      "github.com", "githubusercontent.com", "github.io", "githubassets.com", "ghcr.io",\n    ] },\n    // { name: "\u{1F3AF} \u81EA\u5B9A\u4E49\u5206\u6D41 2", domains: [\n      // \u4EE5\u540E\u9700\u8981\u65F6\u52A0\uFF0C\u4F8B\u5982\uFF1A\n      // "example.com",\n    // ] },\n  ];\n\n  // ================= AI \u57DF\u540D\u5217\u8868\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u65B0 AI \u670D\u52A1\u51FA\u6765\u65F6\u5F80\u8FD9\u91CC\u52A0\u57DF\u540D\u5373\u53EF\uFF08\u542B\u5168\u90E8\u5B50\u57DF\u540D\uFF09\uFF0C\u89C4\u5219\u4E0E DNS policy \u81EA\u52A8\u751F\u6210\uFF0C\u7EDF\u4E00\u8D70\u300C\u{1F916} \u667A\u80FD AI\u300D\u3002\n  // \u53EA\u5199\u4E3B\u57DF\u540D\uFF0C\u4E0D\u7528\u5E26 www.\uFF1B\u5199\u9519\u683C\u5F0F\u4F1A\u81EA\u52A8\u6E05\u6D17/\u4E22\u5F03\u3002\u540C\u4E00\u57DF\u540D\u4E5F\u5199\u8FDB\u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u65F6\uFF0CAI \u4F18\u5148\u3002\n  let aiDomainList = [\n    // OpenAI / ChatGPT / Sora\n    "openai.com", "chatgpt.com", "oaistatic.com", "oaiusercontent.com", "sora.com",\n    // Anthropic / Claude\n    "anthropic.com", "claude.ai", "claude.com", "claudeusercontent.com", "anthropicusercontent.com",\n    // Google Gemini / AI Studio / NotebookLM\n    "gemini.google.com", "aistudio.google.com", "generativelanguage.googleapis.com",\n    "ai.google.dev", "makersuite.google.com", "notebooklm.google.com",\n    // Meta Muse\n    "muse.ai", "meta.ai", "metaaivm.com", "metaaiusercontent.com",\n    // xAI Grok\n    "x.ai", "grok.com",\n    // Microsoft Copilot\n    "copilot.microsoft.com", "githubcopilot.com",\n    // \u5176\u4ED6 AI\n    "perplexity.ai", "pplx.ai", "mistral.ai", "poe.com", "character.ai",\n    "huggingface.co", "replicate.com", "openrouter.ai", "groq.com", "cohere.com",\n    "cursor.com", "cursor.sh", "codeium.com",\n    // \u65B0 AI \u57DF\u540D\u52A0\u5728\u8FD9\u91CC\uFF0C\u4F8B\u5982\uFF1A\n    // "newai.com",\n  ];\n\n  // ================= \u6D41\u5A92\u4F53\u57DF\u540D\u5217\u8868\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u65B0\u6D41\u5A92\u4F53\u670D\u52A1\u5F80\u8FD9\u91CC\u52A0\u57DF\u540D\u5373\u53EF\uFF08\u542B\u5168\u90E8\u5B50\u57DF\u540D\uFF09\uFF0C\u7EDF\u4E00\u8D70\u300C\u{1F3A5} \u6D41\u5A92\u4F53\u300D\u7EC4\uFF08Netflix/Disney \u81EA\u52A8\u63A2\u6D4B+\u624B\u52A8\uFF09\u3002\n  // \u4E0E\u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u91CD\u53E0\u65F6\u81EA\u5B9A\u4E49\u7EC4\u4F18\u5148\uFF08\u5982 YouTube \u5206\u6D41\u7EC4\u5148\u547D\u4E2D\uFF09\uFF1B\u4E0E AI \u5217\u8868\u91CD\u53E0\u65F6 AI \u4F18\u5148\u3002\n  let streamDomainList = [\n    // X / Twitter\n    "x.com", "twitter.com", "t.co", "twimg.com", "pscp.tv",\n    // YouTube\uFF08\u5DF2\u88AB YouTube \u5206\u6D41\u7EC4\u5148\u547D\u4E2D\uFF0C\u8FD9\u91CC\u4F5C\u515C\u5E95\uFF1A\u5220\u6389\u8BE5\u7EC4\u540E\u4ECD\u8D70\u6D41\u5A92\u4F53\uFF09\n    "youtube.com", "youtu.be", "googlevideo.com", "ytimg.com", "ggpht.com",\n    "fonts.googleapis.com",\n    // \u65B0\u6D41\u5A92\u4F53\u57DF\u540D\u52A0\u5728\u8FD9\u91CC\uFF0C\u4F8B\u5982\uFF1A\n    // "netflix.com", "disneyplus.com",\n  ];\n\n  // ================= \u5730\u533A\u5B9A\u4E49\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u52A0\u4E00\u884C\u5C31\u591A\u4E00\u4E2A\u5730\u533A\u7EC4\uFF08+\u9690\u85CF\u6D4B\u901F\u7EC4\uFF09\uFF1Bkw \u662F\u8282\u70B9\u540D\u5339\u914D\u5173\u952E\u8BCD\u3002AI \u5730\u533A\u53CB\u597D\u5EA6\u6392\u5E8F\u590D\u7528\u8FD9\u91CC\u3002\n  let regions = [\n    { group: "\u{1F1ED}\u{1F1F0} \u9999\u6E2F\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1ED}\u{1F1F0} \u9999\u6E2F - \u81EA\u52A8\u6D4B\u901F", kw: ["\u9999\u6E2F", "HK", "Hong Kong", "HongKong"] },\n    { group: "\u{1F1F9}\u{1F1FC} \u53F0\u6E7E\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1F9}\u{1F1FC} \u53F0\u6E7E - \u81EA\u52A8\u6D4B\u901F", kw: ["\u53F0\u6E7E", "TW", "Taiwan", "Taipei", "\u65B0\u5317", "\u5F70\u5316"] },\n    { group: "\u{1F1FA}\u{1F1F8} \u7F8E\u56FD\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1FA}\u{1F1F8} \u7F8E\u56FD - \u81EA\u52A8\u6D4B\u901F", kw: ["\u7F8E\u56FD", "US", "United States", "America", "Los Angeles", "San Jose", "Seattle", "Dallas", "Chicago", "New York", "Silicon", "\u51E4\u51F0\u57CE", "\u5723\u4F55\u585E", "\u6D1B\u6749\u77F6", "\u897F\u96C5\u56FE"] },\n    { group: "\u{1F1E9}\u{1F1EA} \u5FB7\u56FD\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1E9}\u{1F1EA} \u5FB7\u56FD - \u81EA\u52A8\u6D4B\u901F", kw: ["\u5FB7\u56FD", "DE", "Germany", "Frankfurt", "\u6CD5\u5170\u514B\u798F"] },\n    { group: "\u{1F1EF}\u{1F1F5} \u65E5\u672C\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1EF}\u{1F1F5} \u65E5\u672C - \u81EA\u52A8\u6D4B\u901F", kw: ["\u65E5\u672C", "JP", "Japan", "Tokyo", "Osaka", "\u4E1C\u4EAC", "\u5927\u962A"] },\n    { group: "\u{1F1F8}\u{1F1EC} \u65B0\u52A0\u5761\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1F8}\u{1F1EC} \u65B0\u52A0\u5761 - \u81EA\u52A8\u6D4B\u901F", kw: ["\u65B0\u52A0\u5761", "SG", "Singapore", "\u72EE\u57CE"] },\n    // \u65B0\u5730\u533A\u52A0\u5728\u8FD9\u91CC\uFF0C\u4F8B\u5982\uFF1A\n    // { group: "\u{1F1F0}\u{1F1F7} \u97E9\u56FD\u8282\u70B9", speed: "\u26A1\uFE0F \u{1F1F0}\u{1F1F7} \u97E9\u56FD - \u81EA\u52A8\u6D4B\u901F", kw: ["\u97E9\u56FD", "KR", "Korea", "Seoul", "\u9996\u5C14"] },\n  ];\n\n  // ================= \u5F00\u5173\u9009\u9879\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  let options = {\n    ipv6: true,                // IPv6 \u603B\u5F00\u5173\uFF1Afalse \u65F6\u5168\u5C40/DNS/TUN/fake-ip \u7684 v6 \u5168\u90E8\u5173\u95ED\uFF08\u672C\u5730\u65E0 v6 \u65F6\u53EF\u5173\uFF0C\u7701\u7535\u9632\u76F4\u8FDE v6 \u76EE\u6807\u5361\u4F4F\uFF09\n    ipVersion: "ipv4-prefer",  // \u8282\u70B9\u8FDE\u63A5 IP \u7248\u672C\uFF1Aipv4-prefer / ipv6-prefer / ipv4 / ipv6 / dual\n    tunStack: "mips",          // TUN \u534F\u8BAE\u6808\uFF1Amips / mixed / system / gvisor\n    tunMtu: 1500,              // TUN MTU\uFF0C9000 \u541E\u5410\u7565\u597D\u4F46\u8017\u7535/\u517C\u5BB9\u6027\u53D6\u820D\uFF0C\u9ED8\u8BA4 1500\n    tcpConcurrent: true,      // TCP \u5E76\u53D1\u8FDE\u63A5\uFF0Ctrue \u66F4\u5FEB\u4F46\u8D39\u7535\n    healthInterval: 900,       // \u5065\u5EB7\u68C0\u67E5\u95F4\u9694\uFF08\u79D2\uFF09\uFF0C\u8D8A\u5927\u8D8A\u7701\u7535\u3001\u6545\u969C\u53D1\u73B0\u8D8A\u6162\n    healthLazy: true,          // true=\u7EC4\u5185\u65E0\u6D41\u91CF\u65F6\u4E0D\u63A2\u6D4B\uFF08\u7701\u7535\uFF09\n    urlTestTolerance: 50,      // \u81EA\u52A8\u6D4B\u901F\u5BB9\u5DEE\uFF08ms\uFF09\n    generalTestUrl: "http://www.gstatic.com/generate_204",\n    // AI \u63A2\u6D4B\u7AEF\u70B9\uFF1A\u6CE8\u610F\u5BF9\u673A\u623F IP \u53EF\u80FD\u8FD4\u56DE 403\uFF0C\u63A2\u6D4B\u5931\u8D25\u4E0D\u5B8C\u5168\u7B49\u4EF7\u4E8E AI \u4E0D\u53EF\u7528\n    aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",\n    geoUpdateInterval: 168,    // geo \u6570\u636E\u66F4\u65B0\u95F4\u9694\uFF08\u5C0F\u65F6\uFF09\n    ruleSetInterval: 86400,    // \u89C4\u5219\u96C6\u66F4\u65B0\u95F4\u9694\uFF08\u79D2\uFF09\n  };\n\n  // ================= DNS \u670D\u52A1\u5668\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  let dnsServers = {\n    // \u6D77\u5916 DoH\uFF08\u7ECF DNS \u7B56\u7565\u7EC4\u4EE3\u7406\u67E5\u8BE2\uFF0C#DNS \u540E\u7F00\u811A\u672C\u81EA\u52A8\u52A0\uFF0C\u4E0D\u8981\u81EA\u5DF1\u5199\uFF09\n    overseas: ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"],\n    // \u56FD\u5185 DoH\uFF08\u52A0\u5BC6\u89E3\u6790\u56FD\u5185\u57DF\u540D\uFF1B\u672B\u5C3E IP \u5F62\u5F0F\u515C\u5E95\uFF0Cbootstrap \u53CC\u6302\u65F6\u4ECD\u53EF\u52A0\u5BC6\uFF09\n    cnDoh: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query", "https://223.5.5.5/dns-query"],\n    // bootstrap \u660E\u6587 DNS\uFF1A\u4EC5\u7528\u4E8E\u89E3\u6790 DoH \u670D\u52A1\u5668\u81EA\u8EAB\u57DF\u540D\uFF0C\u5FC5\u987B\u662F IP\n    bootstrap: ["223.5.5.5", "119.29.29.29"],\n  };\n\n  // ================= \u89C4\u5219\u96C6\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // name \u88AB\u89C4\u5219\u533A\u5F15\u7528\uFF08ADS/AI/STREAM/TELEGRAM_IP/CN_IP \u4E0D\u8981\u6539\u540D\uFF09\uFF1B\u65B0\u89C4\u5219\u96C6\u52A0\u4E00\u884C\uFF0C\n  // \u518D\u5230\u89C4\u5219\u533A\u52A0\u4E00\u6761 RULE-SET,\u540D\u5B57,\u7B56\u7565\u7EC4 \u5373\u53EF\u3002type: geosite=\u57DF\u540D\u96C6 / geoip=IP\u96C6\n  let ruleProviders = [\n    { name: "ADS", type: "geosite", file: "category-ads-all" },\n    { name: "AI", type: "geosite", file: "category-ai-!cn" },\n    { name: "STREAM", type: "geosite", file: "category-media" },\n    { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },\n    { name: "CN_IP", type: "geoip", file: "cn" },\n  ];\n\n  // ================= \u6D41\u5A92\u4F53\u63A2\u6D4B\u7EC4\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u52A0\u4E00\u884C\u5C31\u591A\u4E00\u4E2A\u9690\u85CF\u63A2\u6D4B\u7EC4\uFF0C\u5E76\u81EA\u52A8\u51FA\u73B0\u5728\u300C\u{1F3A5} \u6D41\u5A92\u4F53\u300D\u7EC4\u9009\u9879\u6700\u524D\u9762\n  let streamProbeGroups = [\n    { name: "\u{1F3A5} Netflix\u81EA\u52A8", url: "https://www.netflix.com/favicon.ico" },\n    { name: "\u{1F3A5} Disney\u81EA\u52A8", url: "https://www.disneyplus.com/favicon.ico" },\n    // { name: "\u{1F3A5} HBO\u81EA\u52A8", url: "https://www.max.com/favicon.ico" },\n  ];\n\n  // ================= AI \u8D28\u91CF\u8BC4\u5206\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // [\u5206\u6570, \u5339\u914D\u6B63\u5219]\uFF1A\u5BF9\u8282\u70B9\u540D+\u670D\u52A1\u5668\u57DF\u540D\u5339\u914D\uFF0C\u547D\u4E2D\u7D2F\u52A0\u3002\u4E70\u4E86\u65B0\u5546\u5BB6\u628A\u57DF\u540D/\u5173\u952E\u8BCD\u52A0\u8FDB\u5BF9\u5E94\u6863\u3002\n  let aiScoreRules = [\n    [100, /\u9759\u6001\\s*(\u4F4F\u5B85|\u5BB6\u5BBD)|static\\s*residential/i],\n    [80, /\u4F4F\u5B85|\u5BB6\u5BBD|\u5BBD\u5E26|\u5BB6\u5EAD\u5BBD\u5E26|residential|\u661F\u94FE|starlink/i],\n    [60, /(^|[^a-z])(comcast|xfinity|verizon|spectrum|charter|cox|frontier|centurylink|optimum|softbank|biglobe|hinet|chunghwa|seednet|singtel|starhub|unifi|maxis|telstra|optus|rogers|telus|shaw|virginmedia|talktalk|telekom|movistar|kpn|ziggo|telenor|telia|elisa)([^a-z]|$)/i],\n    [40, /\u539F\u751F|native|(^|[^a-z])isp([^a-z]|$)/i],\n    [20, /\u4E13\u7EBF|iepl|iplc/i],\n    [-80, /\u673A\u623F|\u6570\u636E\u4E2D\u5FC3|\u5E7F\u64AD|datacenter|data\\s*center|hosting|broadcast|(^|[^a-z])(vultr|digitalocean|linode|hetzner|ovh|amazonaws|azure|oraclecloud|aliyun|tencentcloud|bandwagon|dmit|racknerd|buyvm|hostdare|leaseweb|contabo|netcup|scaleway|upcloud|kamatera|hostinger|psychz|quadranet|colocrossing|sharktech|vps|cloud)([^a-z]|$)/i]\n  ];\n  // AI \u6392\u9664\u5730\u533A\uFF1A\u786C\u6392\u9664\u4E0D\u88AB\u53F0\u6E7E\u8C41\u514D\u8986\u76D6\uFF1B\u8F6F\u6392\u9664\u53EF\u88AB\u53F0\u6E7E\u8C41\u514D\uFF08\u542B\u53F0\u6E7E\u5B57\u6837\u7684\u8282\u70B9\u653E\u884C\uFF09\n  let aiHardExcludeKw = ["\u9999\u6E2F", "HK", "Hong Kong", "HongKong", "\u6FB3\u95E8", "Macau", "\u4FC4\u7F57\u65AF", "RU", "Russia"];\n  let aiSoftExcludeKw = ["\u4E2D\u56FD", "China", "CN", "\u56DE\u56FD", "Domestic"];\n  // AI \u5730\u533A\u53CB\u597D\u5EA6\u6392\u5E8F\uFF08\u540C\u5206\u65F6\u9760\u524D\u5730\u533A\u4F18\u5148\uFF1B\u540D\u5B57\u987B\u4E0E regions \u91CC\u7684\u7EC4\u540D\u5BF9\u5E94\uFF09\n  let aiPriorityRegions = ["\u7F8E\u56FD", "\u65E5\u672C", "\u65B0\u52A0\u5761", "\u53F0\u6E7E", "\u5FB7\u56FD"];\n\n  // ================= \u4FE1\u606F\u8282\u70B9\u8FC7\u6EE4\u8BCD\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // substring\uFF1A\u540D\u5B57\u91CC\u51FA\u73B0\u5C31\u5224\u4FE1\u606F\u8282\u70B9\uFF1Bambiguous\uFF1A\u4EC5\u5F00\u5934\u6216\u7D27\u8DDF\u5192\u53F7\u65F6\u624D\u5224\uFF08\u9632\u8BEF\u6740\u6B63\u5E38\u8282\u70B9\uFF09\n  let infoNodeKeywords = {\n    substring: ["\u5269\u4F59\u6D41\u91CF", "\u5957\u9910\u5230\u671F", "\u8DDD\u79BB\u4E0B\u6B21", "expire", "traffic"],\n    ambiguous: ["\u5B98\u7F51", "\u5730\u5740", "\u91CD\u7F6E", "\u8FC7\u671F", "\u7EF4\u62A4", "\u6545\u969C", "\u4E0B\u7EBF", "\u6D4B\u8BD5"],\n  };\n\n  // ================= fake-ip \u767D\u540D\u5355\u57DF\u540D\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u8FD9\u4E9B\u57DF\u540D\u8FD4\u56DE\u771F\u5B9E IP \u4E0D\u8D70 fake-ip\uFF08\u63A8\u9001/\u7269\u8054\u7F51\u7B49\u9700\u8981\u771F\u5B9E IP \u7684\u670D\u52A1\uFF09\uFF0CDNS \u4E0E\u55C5\u63A2\u4E24\u5904\u81EA\u52A8\u540C\u6B65\n  let fakeIpWhitelist = ["push.apple.com", "mijia.iot.mi.com"];\n\n  // ================= \u62E6\u622A\u540D\u5355\uFF08\u624B\u52A8\u7EF4\u62A4\uFF09 =================\n  // \u6D4F\u89C8\u5668/\u5E94\u7528\u81EA\u5E26 DoH \u57DF\u540D\uFF1A\u62E6\u622A\u540E\u5F3A\u5236\u56DE\u843D\u672C\u5730 DNS\uFF0C\u9632\u6CC4\u9732/\u7ED5\u8FC7\u5206\u6D41\u3002\u67D0 App \u5F02\u5E38\u65F6\u4ECE\u8FD9\u91CC\u5220\u6389\u5BF9\u5E94\u57DF\u540D\n  let dohBlockList = [\n    "dns.google", "cloudflare-dns.com", "chrome.cloudflare-dns.com", "mozilla.cloudflare-dns.com",\n    "security.cloudflare-dns.com", "family.cloudflare-dns.com", "one.one.one.one",\n    "dns.quad9.net", "dns9.quad9.net", "dns10.quad9.net", "dns11.quad9.net",\n    "doh.opendns.com", "dns.adguard-dns.com", "unfiltered.adguard-dns.com", "family.adguard-dns.com",\n    "doh.cleanbrowsing.org", "dns.nextdns.io", "dns.controld.com", "doh.libredns.gr"\n  ];\n  // WebRTC STUN \u57DF\u540D\uFF1A\u9759\u9ED8\u4E22\u5F03\u9632\u771F\u5B9E IP \u6CC4\u9732\uFF08stun*/turn* \u5B50\u57DF\u540D\u6B63\u5219\u5728\u89C4\u5219\u533A\uFF09\n  let stunDomainList = [\n    "stun.l.google.com", "stun1.l.google.com", "stun2.l.google.com",\n    "stun3.l.google.com", "stun4.l.google.com", "stun.cloudflare.com"\n  ];\n\n\n  // ================= \u9876\u90E8\u914D\u7F6E\u6821\u9A8C\u515C\u5E95 =================\n  // \u624B\u6539\u9876\u90E8\u914D\u7F6E\u5199\u9519\u683C\u5F0F\u65F6\u56DE\u9000\u5B89\u5168\u9ED8\u8BA4\u503C\uFF0C\u907F\u514D\u6574\u4EFD\u914D\u7F6E\u52A0\u8F7D\u5931\u8D25\n  {\n    const d = { ipv6: true, ipVersion: "ipv4-prefer", tunStack: "mips", tunMtu: 1500,\n      tcpConcurrent: true, healthInterval: 900, healthLazy: true, urlTestTolerance: 50,\n      generalTestUrl: "http://www.gstatic.com/generate_204",\n      aiTestUrl: "https://ios.chat.openai.com/public-api/mobile/server_status/v1",\n      geoUpdateInterval: 168, ruleSetInterval: 86400 };\n    options = (options && typeof options === "object") ? options : {};\n    for (const k of Object.keys(d)) if (options[k] === undefined) options[k] = d[k];\n    if (!["ipv4-prefer", "ipv6-prefer", "ipv4", "ipv6", "dual"].includes(options.ipVersion)) options.ipVersion = d.ipVersion;\n    if (!["mips", "mixed", "system", "gvisor"].includes(options.tunStack)) options.tunStack = d.tunStack;\n    for (const k of ["tunMtu", "healthInterval", "urlTestTolerance", "geoUpdateInterval", "ruleSetInterval"])\n      if (!(+options[k] > 0)) options[k] = d[k];\n    const strList = (v, fb) => (Array.isArray(v) && v.some((x) => typeof x === "string" && x.trim()))\n      ? v.filter((x) => typeof x === "string" && x.trim()) : fb;\n    dnsServers = (dnsServers && typeof dnsServers === "object") ? dnsServers : {};\n    dnsServers.overseas = strList(dnsServers.overseas, ["https://8.8.8.8/dns-query", "https://1.1.1.1/dns-query"]);\n    dnsServers.cnDoh = strList(dnsServers.cnDoh, ["https://dns.alidns.com/dns-query"]);\n    dnsServers.bootstrap = strList(dnsServers.bootstrap, ["223.5.5.5"]);\n    regions = (Array.isArray(regions) ? regions : []).filter((r) =>\n      r && typeof r.group === "string" && r.group.trim() && typeof r.speed === "string" && r.speed.trim() &&\n      Array.isArray(r.kw) && r.kw.some((k) => typeof k === "string" && k.trim()));\n    streamProbeGroups = (Array.isArray(streamProbeGroups) ? streamProbeGroups : []).filter((g) =>\n      g && typeof g.name === "string" && g.name.trim() && !/[,\\r\\n]/.test(g.name) &&\n      typeof g.url === "string" && /^https?:\\/\\//.test(g.url));\n    aiScoreRules = (Array.isArray(aiScoreRules) ? aiScoreRules : []).filter((r) =>\n      Array.isArray(r) && typeof r[0] === "number" && r[1] instanceof RegExp);\n    aiHardExcludeKw = strList(aiHardExcludeKw, []);\n    aiSoftExcludeKw = strList(aiSoftExcludeKw, []);\n    aiPriorityRegions = strList(aiPriorityRegions, []);\n    infoNodeKeywords = (infoNodeKeywords && typeof infoNodeKeywords === "object") ? infoNodeKeywords : {};\n    infoNodeKeywords.substring = strList(infoNodeKeywords.substring, []);\n    infoNodeKeywords.ambiguous = strList(infoNodeKeywords.ambiguous, []);\n    // \u89C4\u5219\u533A\u5F15\u7528\u7684\u89C4\u5219\u96C6\u7F3A\u5931\u65F6\u81EA\u52A8\u8865\u56DE\uFF0C\u907F\u514D\u5220\u4E86\u63D0\u4F9B\u8005\u5374\u7559\u7740 RULE-SET \u5F15\u7528\u8BA9\u5185\u6838\u62A5\u9519\n    const requiredProviders = [\n      { name: "ADS", type: "geosite", file: "category-ads-all" },\n      { name: "AI", type: "geosite", file: "category-ai-!cn" },\n      { name: "STREAM", type: "geosite", file: "category-media" },\n      { name: "TELEGRAM_IP", type: "geoip", file: "telegram" },\n      { name: "CN_IP", type: "geoip", file: "cn" },\n    ];\n    const seenProvider = new Set();\n    ruleProviders = (Array.isArray(ruleProviders) ? ruleProviders : []).filter((r) => {\n      if (!r || typeof r.name !== "string" || !r.name.trim() || typeof r.file !== "string" || !r.file.trim()) return false;\n      if (seenProvider.has(r.name)) return false;\n      seenProvider.add(r.name);\n      return true;\n    });\n    requiredProviders.forEach((r) => { if (!seenProvider.has(r.name)) ruleProviders.push(r); });\n  }\n\n  // \u56FA\u5B9A\u7B56\u7565\u7EC4\u540D + \u5185\u7F6E\u7B56\u7565\uFF1A\u9884\u5148\u5360\u4F4D\uFF0C\u9632\u6B62\u8282\u70B9\u6539\u540D\u540E\u4E0E\u7EC4\u540D\u649E\u540D\n  const builtinPolicies = ["DIRECT", "REJECT", "PASS"];\n  const fixedGroupNames = [\n    "DNS", "\u{1F30D} \u603B\u51FA\u53E3", "\u{1F44B} \u624B\u52A8\u5207\u6362", "\u{1F517} \u94FE\u5F0F\u843D\u5730", "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C", "\u{1F680} \u94FE\u5F0F\u524D\u7F6E",\n    "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F3AC} \u89C6\u9891\u5E7F\u544A", "\u{1F3A5} \u6D41\u5A92\u4F53", ...streamProbeGroups.map((g) => g.name),\n    "\u{1F916} AI \u81EA\u52A8\u964D\u7EA7", "\u{1F916} \u667A\u80FD AI", "\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C",\n    "\u{1F310} \u5176\u4ED6\u5730\u533A", "\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F"\n  ];\n\n  // ================= 1.1 \u81EA\u5B9A\u4E49\u533A\u8F93\u5165\u6821\u9A8C =================\n  // \u4FEE\u590D\uFF1A\u624B\u5199\u57DF\u540D\u5E26\u7A7A\u683C/\u5927\u5199/+./*. \u524D\u7F00\u6216\u5199\u9519\u683C\u5F0F\u65F6\uFF0C\u539F\u6837\u62FC\u8FDB\u89C4\u5219\u4F1A\u8BA9\u5185\u6838\u6574\u4EFD\u914D\u7F6E\u52A0\u8F7D\u5931\u8D25\uFF1B\n  // \u8FD9\u91CC\u7EDF\u4E00\u89C4\u8303\u5316\uFF08\u53BB\u7A7A\u683C\u3001\u8F6C\u5C0F\u5199\u3001\u53BB\u524D\u7F00\uFF09\u5E76\u4E22\u5F03\u975E\u6CD5\u6761\u76EE\u3001\u53BB\u91CD\u3002\n  // \u4FEE\u590D\uFF1A\u540C\u4E00\u57DF\u540D\u540C\u65F6\u51FA\u73B0\u5728\u76F4\u8FDE/\u5206\u6D41\u7EC4\u65F6\u89C4\u5219\u4E0E DNS policy \u4F18\u5148\u7EA7\u4E0D\u4E00\u81F4\uFF0C\n  // \u6309 \u76F4\u8FDE > \u5206\u6D41\u7EC4\uFF08\u6392\u524D\u7EC4\u4F18\u5148\uFF09\u53EA\u4FDD\u7559\u4E00\u5904\u3002\n  // \u4FEE\u590D\uFF1A\u5206\u6D41\u7EC4\u540D\u4E3A\u7A7A\u3001\u542B\u9017\u53F7/\u6362\u884C\u3001\u4E0E\u56FA\u5B9A\u7EC4\u91CD\u540D\u6216\u5F7C\u6B64\u91CD\u540D\u65F6\u4E22\u5F03\u8BE5\u7EC4\uFF0C\u907F\u514D\u751F\u6210\u975E\u6CD5\u89C4\u5219/\u91CD\u540D\u7EC4\u3002\n  const normalizeDomain = (d) => {\n    if (typeof d !== "string") return null;\n    const s = d.trim().toLowerCase().replace(/^(\\+\\.|\\*\\.)/, "").replace(/\\.$/, "");\n    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s) ? s : null;\n  };\n  const sanitizeDomains = (list, exclude) => [...new Set(\n    (Array.isArray(list) ? list : []).map(normalizeDomain).filter((d) => d && !exclude.has(d))\n  )];\n  customDirectList = sanitizeDomains(customDirectList, new Set());\n  adWhitelist = sanitizeDomains(adWhitelist, new Set());\n  aiDomainList = sanitizeDomains(aiDomainList, new Set(customDirectList));\n  streamDomainList = sanitizeDomains(streamDomainList, new Set([...customDirectList, ...aiDomainList]));\n  fakeIpWhitelist = sanitizeDomains(fakeIpWhitelist, new Set());\n  dohBlockList = sanitizeDomains(dohBlockList, new Set());\n  stunDomainList = sanitizeDomains(stunDomainList, new Set());\n  {\n    const seenDomains = new Set([...customDirectList, ...aiDomainList]);\n    const seenGroupNames = new Set([...builtinPolicies, ...fixedGroupNames]);\n    customRouteGroups = (Array.isArray(customRouteGroups) ? customRouteGroups : [])\n      .filter((g) => {\n        if (!g || typeof g.name !== "string") return false;\n        const name = g.name.trim();\n        if (!name || /[,\\r\\n]/.test(name) || seenGroupNames.has(name)) return false;\n        seenGroupNames.add(name);\n        g.name = name;\n        return true;\n      })\n      .map((g) => {\n        const domains = sanitizeDomains(g.domains, seenDomains);\n        domains.forEach((d) => seenDomains.add(d));\n        return { name: g.name, domains };\n      });\n  }\n  fixedGroupNames.push(...customRouteGroups.map((g) => g.name));\n\n  // ================= 2. \u5173\u952E\u8BCD\u5339\u914D\uFF08\u6B63\u5219\u9884\u7F16\u8BD1\u7F13\u5B58 + \u4E09\u5B57\u6BCD\u673A\u573A\u4EE3\u7801\u53D8\u4F53\uFF09 =================\n  // \u4FEE\u590D\uFF1AHKG/TWN/JPN/SGP/USA/DEU/RUS \u7B49\u5E38\u89C1\u547D\u540D\u73B0\u5728\u80FD\u6B63\u786E\u547D\u4E2D\u5730\u533A\n  // \u4FEE\u590D\uFF1ACN2 / CN-2 / CN 2 \u7EDF\u4E00\u89C6\u4E3A\u7EBF\u8DEF\u6807\u7B7E\uFF0C\u4E0D\u5224\u5B9A\u4E3A\u4E2D\u56FD\u8282\u70B9\n  const boundaryPatterns = {\n    us: "us(?:a)?", de: "de(?:u)?", hk: "hk(?:g)?", tw: "tw(?:n)?",\n    jp: "jp(?:n)?", sg: "sg(?:p)?", ru: "ru(?:s)?", cn: "cn(?![- ]?2)", isp: "isp"\n  };\n  const regexCache = new Map();\n  const lowerCache = new Map(); // \u8282\u70B9\u540D\u5C0F\u5199\u7F13\u5B58\uFF0C\u907F\u514D\u540C\u4E00\u540D\u5B57\u88AB\u53CD\u590D toLowerCase\n  const matchKeywords = (name, kws) => kws.some((k) => {\n    const lower = k.toLowerCase();\n    let re = regexCache.get(lower);\n    if (re === undefined) {\n      const b = boundaryPatterns[lower];\n      re = b ? new RegExp("(^|[^a-z])" + b + "($|[^a-z])", "i") : null;\n      regexCache.set(lower, re);\n    }\n    if (re) return re.test(name);\n    let nameLower = lowerCache.get(name);\n    if (nameLower === undefined) { nameLower = name.toLowerCase(); lowerCache.set(name, nameLower); }\n    return nameLower.includes(lower);\n  });\n\n  // ================= 3. \u8282\u70B9\u6E05\u6D17 =================\n  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];\n  const infoSubstring = infoNodeKeywords.substring;\n  const infoAmbiguous = infoNodeKeywords.ambiguous;\n  const isInfoNode = (name) => {\n    const lower = name.toLowerCase();\n    if (infoSubstring.some((k) => lower.includes(k))) return true;\n    const trimmed = name.trim();\n    // \u4FEE\u590D\uFF1A\u6B67\u4E49\u8BCD\u5728\u5F00\u5934\u65F6\u8981\u6C42\u7D27\u8DDF\u5206\u9694\u7B26\uFF0C\u907F\u514D"\u6545\u969C\u8F6C\u79FB-\u7F8E\u56FD"\u8FD9\u7C7B\u6B63\u5E38\u8282\u70B9\u88AB\u8BEF\u6740\n    return infoAmbiguous.some((k) =>\n      trimmed === k ||\n      (trimmed.startsWith(k) && "\uFF1A: \\t-|/\xB7\u3010[\uFF08(".includes(trimmed[k.length])) ||\n      name.includes(k + "\uFF1A") || name.includes(k + ":")\n    );\n  };\n  // \u4FEE\u590D\uFF1A\u65E0 type \u7684\u6761\u76EE\u4E0D\u662F\u5408\u6CD5\u8282\u70B9\uFF0C\u7559\u7740\u4F1A\u8BA9\u5185\u6838\u6574\u4EFD\u914D\u7F6E\u52A0\u8F7D\u5931\u8D25\uFF0C\u76F4\u63A5\u8FC7\u6EE4\n  const validProxies = rawProxies.filter(\n    (p) => p && typeof p.name === "string" && p.name.trim() &&\n      typeof p.type === "string" && p.type.trim() && !isInfoNode(p.name)\n  );\n\n  // \u4FEE\u590D\uFF1A\u5DF2\u5E26 [type] \u6807\u7B7E\u65F6\u4E0D\u91CD\u590D\u8FFD\u52A0\uFF0C\u811A\u672C\u91CD\u590D\u6267\u884C\u4FDD\u6301\u5E42\u7B49\n  const tagProtocol = (p) =>\n    (p.type && !p.name.endsWith(`[${p.type}]`)) ? `${p.name} [${p.type}]` : p.name;\n  const relayNodes = [], normalNodes = [], existingTransit = [];\n  const usedNames = new Set([...builtinPolicies, ...fixedGroupNames, ...regions.flatMap((r) => [r.group, r.speed])]);\n  const makeUnique = (n) => {\n    if (!usedNames.has(n)) { usedNames.add(n); return n; }\n    let i = 2;\n    while (usedNames.has(n + " #" + i)) i++;\n    const final = n + " #" + i;\n    usedNames.add(final);\n    return final;\n  };\n\n  const relayMarker = /\u94FE\u5F0F\u4EE3\u7406|\u94FE\u5F0F\u843D\u5730/;\n  const renameMap = new Map(); // \u65E7\u540D -> \u65B0\u540D\uFF0C\u7528\u4E8E\u4FEE\u6B63\u8BA2\u9605\u539F\u6709\u7684 dialer-proxy \u5F15\u7528\n  // \u4FEE\u590D\uFF1A\u591A\u4E2A\u8282\u70B9\u540C\u65E7\u540D\u65F6\u5F15\u7528\u672C\u8EAB\u6709\u6B67\u4E49\uFF0C\u4E0D\u767B\u8BB0\u6620\u5C04\uFF0Cdialer \u56DE\u9000\u7EDF\u4E00\u524D\u7F6E\u7EC4\n  const oldNameCount = new Map();\n  validProxies.forEach((p) => oldNameCount.set(p.name, (oldNameCount.get(p.name) || 0) + 1));\n  validProxies.forEach((p) => {\n    p["ip-version"] = options.ipVersion; // \u8282\u70B9\u8FDE\u63A5 IP \u7248\u672C\uFF0C\u9876\u90E8 options \u53EF\u8C03\n    if (p["udp"] === undefined) p["udp"] = true;\n    const oldName = p.name;\n    p.name = p.name.trim();\n    // \u811A\u672C\u91CD\u590D\u6267\u884C\u65F6\uFF0C\u5DF2\u751F\u6210\u7684\u4E2D\u8F6C\u514B\u9686\u539F\u6837\u4FDD\u7559\uFF0C\u4E0D\u5F53\u843D\u5730\u8282\u70B9\u91CD\u547D\u540D\u3001\u4E5F\u4E0D\u518D\u514B\u9686\n    if (p.name.startsWith("\u{1F500} \u4E2D\u8F6C - ") && p["dialer-proxy"]) {\n      p.name = makeUnique(p.name);\n      existingTransit.push(p.name);\n      if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);\n      return;\n    }\n    const isRelayByName = relayMarker.test(p.name);\n    if (isRelayByName || p["dialer-proxy"]) {\n      let cleanName = p.name;\n      ["\u94FE\u5F0F\u4EE3\u7406 - ", "\u94FE\u5F0F\u843D\u5730 - ", "\u843D\u5730 - "].forEach((pre) => {\n        if (cleanName.includes(pre)) cleanName = cleanName.split(pre).pop();\n      });\n      cleanName = cleanName.replace("\u624B\u52A8\u8282\u70B9 - ", "");\n      p.name = makeUnique("\u{1F517} \u94FE\u5F0F\u843D\u5730 - " + tagProtocol({ ...p, name: cleanName.trim() }));\n      if (!isRelayByName && p["dialer-proxy"]) {\n        // \u4FEE\u590D\uFF1A\u8BA2\u9605\u81EA\u5E26 dialer-proxy \u7684\u8282\u70B9\u4FDD\u7559\u539F\u94FE\u5F0F\u8BED\u4E49\uFF0C\u6539\u540D\u540E\u518D\u91CD\u6620\u5C04\n        p._originalDialer = p["dialer-proxy"];\n      } else {\n        // \u843D\u5730\u7ECF\u4E2D\u8F6C\u7EC4\u62E8\u53F7\uFF1A\u4E2D\u8F6C\u7EC4\u9ED8\u8BA4\u9009\u300C\u{1F680} \u94FE\u5F0F\u524D\u7F6E\u300D\u5373\u8DF3\u8FC7\u4E2D\u8F6C\uFF08\u524D\u7F6E\u2192\u843D\u5730\uFF09\uFF0C\n        // \u9700\u8981\u65F6\u5728\u4E2D\u8F6C\u7EC4\u9009\u4E00\u4E2A\u8282\u70B9\uFF0C\u94FE\u8DEF\u53D8\u524D\u7F6E\u2192\u4E2D\u8F6C\u2192\u843D\u5730\n        p["dialer-proxy"] = "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C";\n      }\n      relayNodes.push(p.name);\n    } else {\n      p.name = makeUnique(tagProtocol(p));\n      normalNodes.push(p.name);\n    }\n    if (oldNameCount.get(oldName) === 1) renameMap.set(oldName, p.name);\n  });\n  // \u7B2C\u4E8C\u904D\uFF1A\u628A\u539F\u6709 dialer-proxy \u6307\u5411\u91CD\u6620\u5C04\u5230\u6539\u540D\u540E\u7684\u8282\u70B9\n  // \u76EE\u6807\u7F3A\u5931 / \u6307\u5411\u81EA\u8EAB / \u6307\u5411\u53E6\u4E00\u4E2A\u94FE\u5F0F\u8282\u70B9\uFF08\u53EF\u80FD\u6210\u73AF\uFF09\u65F6\uFF0C\u56DE\u9000\u5230\u7EDF\u4E00\u524D\u7F6E\u7EC4\n  const relaySet = new Set(relayNodes);\n  validProxies.forEach((p) => {\n    if (p._originalDialer !== undefined) {\n      const mapped = renameMap.get(p._originalDialer);\n      // \u4FEE\u590D\uFF1A\u8BA2\u9605\u663E\u5F0F\u5199 dialer-proxy: DIRECT \u65F6\u4FDD\u7559\u539F\u8BED\u4E49\uFF0C\u4E0D\u6539\u6210\u7EDF\u4E00\u524D\u7F6E\n      p["dialer-proxy"] = p._originalDialer === "DIRECT" ? "DIRECT"\n        : (mapped && mapped !== p.name && !relaySet.has(mapped)) ? mapped : "\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C";\n      delete p._originalDialer;\n    }\n  });\n  // \u4E2D\u8F6C\u514B\u9686\uFF1A\u6BCF\u4E2A\u666E\u901A\u8282\u70B9\u514B\u9686\u4E00\u4EFD\u5E76\u7ECF\u524D\u7F6E\u7EC4\u62E8\u53F7\uFF0C\u4F9B\u300C\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C\u300D\u7EC4\u9009\u62E9\uFF1B\n  // \u539F\u8282\u70B9\u4E0D\u53D7\u5F71\u54CD\uFF0C\u5E73\u65F6\u4ECD\u53EF\u5355\u72EC\u76F4\u8FDE\u4F7F\u7528\u3002\u65E0\u843D\u5730\u8282\u70B9\u65F6\u4E0D\u751F\u6210\uFF0C\u907F\u514D\u8282\u70B9\u5217\u8868\u7FFB\u500D\u3002\n  const transitNodes = [...existingTransit];\n  if (relayNodes.length) {\n    const byName = new Map(validProxies.map((p) => [p.name, p]));\n    normalNodes.forEach((name) => {\n      if (existingTransit.includes("\u{1F500} \u4E2D\u8F6C - " + name)) return;\n      const src = byName.get(name);\n      if (!src) return;\n      const clone = { ...src, name: makeUnique("\u{1F500} \u4E2D\u8F6C - " + name), "dialer-proxy": "\u{1F680} \u94FE\u5F0F\u524D\u7F6E" };\n      delete clone._originalDialer;\n      transitNodes.push(clone.name);\n      validProxies.push(clone);\n    });\n  }\n  config.proxies = validProxies;\n\n  const allNormal = normalNodes.length ? normalNodes : ["DIRECT"];\n  const hasRelay = relayNodes.length > 0;\n  // UDP \u7CFB\u8282\u70B9\u68C0\u6D4B\uFF1AHysteria/Hysteria2/TUIC \u670D\u52A1\u5668\u76D1\u542C UDP\uFF08\u5E38\u89C1 UDP 443\uFF09\uFF0C\n  // \u8BA2\u9605\u91CC\u5B58\u5728\u8FD9\u7C7B\u8282\u70B9\u65F6\u81EA\u52A8\u8DF3\u8FC7 QUIC \u62E6\u622A\u89C4\u5219\uFF0C\u907F\u514D\u65AD\u8282\u70B9\n  const hasUdpNodes = validProxies.some((p) => ["hysteria", "hysteria2", "tuic"].includes(String(p.type || "").toLowerCase()));\n\n  // ================= 4. \u5730\u533A\u5206\u7EC4 =================\n  const generalTestUrl = options.generalTestUrl;\n  const aiTestUrl = options.aiTestUrl;\n  const builtinSet = new Set(builtinPolicies);\n  // \u7EC4\u5185\u6210\u5458\u53BB\u91CD\uFF08\u7A7A\u8BA2\u9605\u65F6 allNormal \u7684 DIRECT \u4E0E\u663E\u5F0F DIRECT \u4F1A\u91CD\u590D\uFF0C\u91CD\u590D\u6210\u5458\u53EF\u80FD\u8BA9\u5185\u6838\u62A5\u9519\uFF09\n  const dedupe = (arr) => [...new Set(arr)];\n  const createSelectGroup = (name, proxies) => ({ name, type: "select", proxies: dedupe(proxies), "interrupt-exist-connections": false });\n  // \u6D4B\u901F\u95F4\u9694/lazy \u7531\u9876\u90E8 options \u63A7\u5236\uFF08\u7701\u7535\uFF09\uFF1Bexpected-status \u663E\u5F0F\u58F0\u660E\uFF0C\u6D88\u9664\u5185\u6838\u7248\u672C\u9ED8\u8BA4\u503C\u5DEE\u5F02\n  const createTestGroup = (name, type, proxies, hidden = false, customUrl = generalTestUrl, extra = {}) => {\n    proxies = dedupe(proxies);\n    if (!proxies.length) proxies = ["DIRECT"]; // \u7A7A\u6210\u5458\u7EC4\u4F1A\u8BA9\u5185\u6838\u62A5\u9519\uFF0C\u515C\u5E95 DIRECT\n    // \u4FEE\u590D\uFF1A\u6210\u5458\u53EA\u5269\u5185\u7F6E\u7B56\u7565\uFF08\u7A7A\u8BA2\u9605\u515C\u5E95 DIRECT\uFF09\u65F6\u964D\u7EA7\u4E3A select\uFF0C\u907F\u514D\u5185\u6838\u5BF9\u7EAF\u5185\u7F6E\u7B56\u7565\u6D4B\u901F\u7EC4\u62A5\u9519\n    if (proxies.every((p) => builtinSet.has(p))) {\n      return { name, type: "select", proxies, hidden, "interrupt-exist-connections": false };\n    }\n    return {\n      name, type, proxies, hidden, url: customUrl, interval: options.healthInterval, lazy: options.healthLazy,\n      "expected-status": "200-299",\n      ...(type === "url-test" ? { tolerance: options.urlTestTolerance } : {}),\n      "interrupt-exist-connections": false,\n      ...extra\n    };\n  };\n\n  const activeRegionGroups = [], regionGroupObjects = [], allKnownKw = [];\n  // \u4FEE\u590D\uFF1A\u65E0\u666E\u901A\u8282\u70B9\u65F6 allNormal \u662F DIRECT \u515C\u5E95\uFF0C\u4E0D\u518D\u751F\u6210\u53EA\u542B DIRECT \u7684\u5730\u533A/\u5176\u4ED6\u7EC4\n  const hasNormalNodes = normalNodes.length > 0;\n  regions.forEach(({ group, speed, kw }) => {\n    allKnownKw.push(...kw);\n    const matched = hasNormalNodes ? allNormal.filter((n) => matchKeywords(n, kw)) : [];\n    if (matched.length) {\n      activeRegionGroups.push(group);\n      regionGroupObjects.push(createSelectGroup(group, [speed, ...matched]));\n      regionGroupObjects.push(createTestGroup(speed, "url-test", matched, true));\n    }\n  });\n  const otherNodes = hasNormalNodes ? allNormal.filter((n) => !matchKeywords(n, allKnownKw)) : [];\n  if (otherNodes.length) {\n    activeRegionGroups.push("\u{1F310} \u5176\u4ED6\u5730\u533A");\n    regionGroupObjects.push(createSelectGroup("\u{1F310} \u5176\u4ED6\u5730\u533A", ["\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F", ...otherNodes]));\n    regionGroupObjects.push(createTestGroup("\u26A1\uFE0F \u{1F310} \u5176\u4ED6 - \u81EA\u52A8\u6D4B\u901F", "url-test", otherNodes, true));\n  }\n\n  // ================= 5. AI \u8D28\u91CF\u6C60 =================\n  // AI \u8D28\u91CF\u8BC4\u5206\uFF1A\u8986\u5199\u9636\u6BB5\u65E0\u6CD5\u9010\u8282\u70B9\u5B9E\u6D4B\u843D\u5730 IP\uFF08\u9700 Sub-Store+HTTP-META \u5728\u8BA2\u9605\u5C42\u68C0\u6D4B\u6253\u6807\uFF09\uFF0C\n  // \u8FD9\u91CC\u7528\u540D\u5B57 + \u670D\u52A1\u5668\u57DF\u540D\u53CC\u4FE1\u53F7\u4F30\u7B97\uFF1A\u9759\u6001\u4F4F\u5B85 > \u5BB6\u5BBD/\u661F\u94FE > \u8FD0\u8425\u5546\u57DF\u540D > \u539F\u751F > \u4E13\u7EBF > \u666E\u901A > \u673A\u623F/\u5E7F\u64AD\u3002\n  // \u670D\u52A1\u5668\u57DF\u540D\u662F\u540D\u5B57\u4E4B\u5916\u7684\u771F\u5B9E\u4FE1\u53F7\uFF1Acomcast/softbank/hinet \u7B49\u8FD0\u8425\u5546\u57DF\u540D\u591A\u4E3A\u5BB6\u5BBD\u843D\u5730\uFF0C\n  // vultr/hetzner/dmit \u7B49\u673A\u623F\u5546\u5BB6\u57DF\u540D\u57FA\u672C\u662F\u6570\u636E\u4E2D\u5FC3 IP\u3002\n  const aiServerByName = new Map(validProxies.map((p) => [p.name, String(p.server || "")]));\n  const aiQualityScore = (name) => {\n    const haystack = name + " " + (aiServerByName.get(name) || "");\n    let score = 0;\n    for (const [points, re] of aiScoreRules) if (re.test(haystack)) score += points;\n    return score;\n  };\n  // \u5730\u533A AI \u53CB\u597D\u5EA6\u6392\u5E8F\uFF1A\u76F4\u63A5\u590D\u7528 regions \u7684\u5173\u952E\u8BCD\uFF0C\u4E0D\u518D\u91CD\u590D\u7EF4\u62A4\u4E00\u4EFD\u7F8E\u56FD\u5217\u8868\n  const regionKw = (g) => (regions.find((r) => r.group.includes(g)) || { kw: [] }).kw;\n  const aiPriorityOrder = aiPriorityRegions.map(regionKw).filter((kws) => kws.length);\n  const getAiRank = (name) => {\n    const idx = aiPriorityOrder.findIndex((kws) => matchKeywords(name, kws));\n    return idx === -1 ? 99 : idx;\n  };\n  // \u6392\u5E8F\uFF1A\u8D28\u91CF\u5206\u964D\u5E8F > \u5730\u533A\u53CB\u597D\u5EA6 > \u540D\u5B57\uFF08\u786E\u5B9A\u6027\uFF09\uFF0C\u9884\u8BA1\u7B97\u907F\u514D\u6BD4\u8F83\u5668\u91CC\u53CD\u590D\u5339\u914D\n  const byQuality = (arr) => {\n    const scores = new Map(arr.map((n) => [n, aiQualityScore(n)]));\n    const ranks = new Map(arr.map((n) => [n, getAiRank(n)]));\n    return [...arr].sort((a, b) =>\n      scores.get(b) - scores.get(a) || ranks.get(a) - ranks.get(b) || a.localeCompare(b));\n  };\n  // \u53F0\u6E7E\u8C41\u514D\uFF1A\u542B \u53F0\u6E7E/TW/Taiwan \u7684\u8282\u70B9\u4E0D\u56E0 "\u4E2D\u56FD"/"CN"/"China" \u88AB\u8BEF\u6392\u9664\uFF0C\n  // \u4F46\u4FEE\u590D\uFF1A\u540C\u65F6\u542B\u9999\u6E2F/\u6FB3\u95E8/\u4FC4\u7F57\u65AF\u7684\u8282\u70B9\u4ECD\u6392\u9664\uFF08\u5982"\u53F0\u6E7E TW \u9999\u6E2F\u4E2D\u8F6C"\uFF09\n  const taiwanKw = ["\u53F0\u6E7E", "TW", "Taiwan", "Taipei"];\n  // \u5019\u9009\u542B\u94FE\u5F0F\u843D\u5730\u8282\u70B9\uFF1A\u5BB6\u5BBD/\u539F\u751F\u843D\u5730\u6B63\u662F AI \u6700\u60F3\u8981\u7684\u51FA\u53E3\uFF0C\u81EA\u52A8\u964D\u7EA7\u5E94\u80FD\u9009\u4E2D\n  const aiCandidateNodes = [...relayNodes, ...allNormal].filter((n) => {\n    if (matchKeywords(n, aiHardExcludeKw)) return false;\n    if (matchKeywords(n, taiwanKw)) return true;\n    return !matchKeywords(n, aiSoftExcludeKw);\n  });\n  const aiPool = aiCandidateNodes.length ? aiCandidateNodes : [...relayNodes, ...allNormal];\n  // \u5355\u6C60\u8D28\u91CF\u5E8F\uFF1A\u5168\u90E8 AI \u5019\u9009\u6309\u8D28\u91CF\u5206\u6392\u5E8F\uFF08\u5BB6\u5BBD/\u8FD0\u8425\u5546 > \u539F\u751F/\u4E13\u7EBF > \u666E\u901A/\u673A\u623F\uFF09\uFF0C\n  // \u4E00\u4E2A\u9690\u85CF fallback \u7EC4\u6309\u5E8F\u63A2\u6D4B AI \u7AEF\u70B9\uFF0C\u9009\u7B2C\u4E00\u4E2A\u80FD\u901A\u8FC7\u7684\u6700\u9AD8\u8D28\u91CF\u8282\u70B9\uFF0C\n  // \u63A2\u6D4B\u88AB\u62D2\uFF08403 \u7B49\uFF09\u81EA\u52A8\u8DF3\u8FC7\uFF1B\u65E0\u5BB6\u5BBD\u65F6\u81EA\u7136\u964D\u7EA7\u5230\u6C60\u4E2D\u8D28\u91CF\u6700\u9AD8\u7684\u53EF\u7528 IP\u3002\n  // \u76F8\u6BD4 url-test \u9009\u6700\u5FEB\uFF0C\u51FA\u53E3 IP \u66F4\u7A33\u5B9A\uFF0C\u4E0D\u6613\u89E6\u53D1 AI \u98CE\u63A7\u3002\n  // lazy:true \u4EC5 AI \u7EC4\u6709\u6D41\u91CF\u65F6\u63A2\u6D4B\uFF0C\u95F2\u7F6E\u4E0D\u5524\u9192\u5C04\u9891\uFF0C\u624B\u673A\u7701\u7535\uFF1B\u95F4\u9694 900s\u3002\n  // \u754C\u9762\u4E0A\u53EA\u663E\u793A\u300C\u{1F916} \u667A\u80FD AI\u300D\u4E00\u4E2A\u7EC4\uFF0C\u81EA\u52A8\u964D\u7EA7\u7EC4\u9690\u85CF\u3002\n  const aiCascadeName = "\u{1F916} AI \u81EA\u52A8\u964D\u7EA7";\n  const aiCascadeGroup = createTestGroup(\n    aiCascadeName, "fallback", byQuality(aiPool), true, aiTestUrl,\n    { "max-failed-times": 3, interval: options.healthInterval, lazy: options.healthLazy }\n  );\n\n  \n  // ================= 6. \u5168\u5C40\uFF1A\u4F4E\u5F00\u9500\u4F18\u5148 =================\n  config["mode"] = "rule";\n  config["log-level"] = "warning";\n  config["ipv6"] = options.ipv6;\n  config["tcp-concurrent"] = options.tcpConcurrent;\n  config["unified-delay"] = true;\n  config["find-process-mode"] = "off";\n  config["global-client-fingerprint"] = "chrome";\n  // \u5B89\u5168\u4FEE\u590D\uFF1A\u8BA2\u9605\u81EA\u5E26\u7684 allow-lan/bind-address \u4F1A\u628A\u4EE3\u7406\u7AEF\u53E3\u65E0\u9274\u6743\u66B4\u9732\u7ED9\u5C40\u57DF\u7F51\uFF0C\u5F3A\u5236\u5173\u95ED\n  // \uFF08\u5BA2\u6237\u7AEF UI \u91CC\u624B\u52A8\u5F00\u542F\u7684\u5C40\u57DF\u7F51\u5171\u4EAB\u7531\u5BA2\u6237\u7AEF\u5728\u8986\u5199\u540E\u53E6\u884C\u8BBE\u7F6E\uFF0C\u4E0D\u53D7\u5F71\u54CD\uFF09\n  config["allow-lan"] = false;\n  delete config["bind-address"];\n  // \u5B89\u5168\u4FEE\u590D\uFF1Aexternal-controller \u53EA\u4FDD\u7559\u73AF\u56DE\u5730\u5740\uFF1B\u901A\u914D/LAN IP/\u975E\u6CD5\u503C\u4E00\u5F8B\u9501\u5B9A 127.0.0.1 \u5E76\u5C3D\u91CF\u4FDD\u7559\u539F\u7AEF\u53E3\n  {\n    const ec = typeof config["external-controller"] === "string" ? config["external-controller"].trim() : "";\n    const m = ec.match(/^(?:\\[([^\\]]+)\\]|([^:]*))(?::(\\d{1,5}))?$/);\n    const host = m ? (m[1] || m[2] || "") : "";\n    const port = m && m[3] && +m[3] >= 1 && +m[3] <= 65535 ? m[3] : "9090";\n    if (!["127.0.0.1", "localhost", "::1"].includes(host.toLowerCase())) {\n      config["external-controller"] = "127.0.0.1:" + port;\n    }\n    // \u8BA2\u9605\u81EA\u5E26\u7684 TLS \u63A7\u5236\u5668\u540C\u7406\uFF1A\u975E\u73AF\u56DE\u76F4\u63A5\u79FB\u9664\uFF0C\u907F\u514D\u7ED5\u8FC7\u4E0A\u9762\u7684\u9501\u5B9A\n    const ect = typeof config["external-controller-tls"] === "string" ? config["external-controller-tls"].trim() : "";\n    if (ect && !/^(127\\.0\\.0\\.1|localhost|\\[::1\\])(:\\d{1,5})?$/.test(ect)) {\n      delete config["external-controller-tls"];\n    }\n  }\n  config["profile"] = Object.assign({}, config.profile, { "store-selected": true, "store-fake-ip": true });\n  config["tun"] = Object.assign({}, config.tun, {\n    enable: true,\n    stack: options.tunStack,\n    mtu: options.tunMtu,\n    "auto-route": true,\n    "auto-redirect": true, // \u4EC5 Linux/OpenWrt \u751F\u6548\uFF0C\u5176\u4ED6\u5E73\u53F0\u5FFD\u7565\n    "auto-detect-interface": true,\n    "strict-route": true,\n    "dns-hijack": ["any:53", "tcp://any:53"],\n    // \u5B8C\u5168\u9525\u5F62 NAT\uFF0C\u6E38\u620F\u8054\u673A/\u8BED\u97F3/P2P \u6253\u6D1E\u53CB\u597D\n    "endpoint-independent-nat": true,\n    "inet4-address": ["172.19.0.1/30"],\n    ...(options.ipv6 ? { "inet6-address": ["fdfe:dcba:9876::1/126"] } : {}),\n    "route-address": options.ipv6\n      ? ["0.0.0.0/1", "128.0.0.0/1", "::/1", "8000::/1"]\n      : ["0.0.0.0/1", "128.0.0.0/1"]\n  });\n  if (!options.ipv6) delete config["tun"]["inet6-address"];\n  const geoxBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/";\n  config["geox-url"] = {\n    geoip: geoxBase + "geoip.dat",\n    geosite: geoxBase + "geosite.dat",\n    mmdb: geoxBase + "country.mmdb"\n  };\n  config["geo-auto-update"] = true;\n  config["geo-update-interval"] = options.geoUpdateInterval;\n  config["sniffer"] = {\n    enable: true, "force-dns-mapping": false, "parse-pure-ip": true, "override-destination": false,\n    // \u5F00\u542F HTTP/TLS \u55C5\u63A2\u63D0\u53D6\u57DF\u540D\u4F9B\u89C4\u5219\u5339\u914D\uFF0C\u76EE\u6807 IP \u4EA4\u7531\u9876\u5C42 override-destination: false \u7EDF\u4E00\u4FDD\u62A4\n    sniff: {\n      TLS: { ports: [443, 8443] }, HTTP: { ports: [80, "8080-8880"] },\n      // \u6709 UDP \u7CFB\u8282\u70B9\u65F6 QUIC \u4E0D\u62E6\u622A\uFF0C\u55C5\u63A2 QUIC \u57DF\u540D\u4F9B\u89C4\u5219\u5339\u914D\uFF1B\u65E0 UDP \u8282\u70B9\u65F6 QUIC \u5DF2\u88AB\u89C4\u5219\u4E22\u5F03\u65E0\u9700\u55C5\u63A2\n      ...(hasUdpNodes ? { QUIC: { ports: [443] } } : {})\n    },\n    "skip-domain": [...fakeIpWhitelist.map((d) => "+." + d), ...customDirectList.map((d) => "+." + d)],\n    "skip-dst-address": [\n      "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",\n      "169.254.0.0/16", "100.64.0.0/10",\n      "0.0.0.0/8",\n      "224.0.0.0/4",\n      "::1/128", "fc00::/7", "fe80::/10",\n      "ff00::/8"\n    ]\n  };\n\n  // ================= 7. DNS =================\n  // DoH \u672B\u5C3E "#DNS" \u8868\u793A\u901A\u8FC7\u4E0B\u65B9\u7B56\u7565\u7EC4 "DNS" \u53D1\u8D77\u67E5\u8BE2\uFF0C\u4E0D\u53EF\u5220\u9664\u8BE5\u7EC4\uFF1B\u670D\u52A1\u5668\u540D\u5355\u5728\u9876\u90E8 dnsServers\n  const dnsGoogle = dnsServers.overseas[0] + "#DNS";\n  const dnsCloudflare = (dnsServers.overseas[1] || dnsServers.overseas[0]) + "#DNS";\n  const cnDns = dnsServers.bootstrap;\n  const cnDoh = dnsServers.cnDoh;\n  config["dns"] = {\n    enable: true, ipv6: options.ipv6,\n    "prefer-h3": false,\n    "cache-algorithm": "arc",\n    "enhanced-mode": "fake-ip", "fake-ip-range": "198.18.0.1/16",\n    // \u4FEE\u590D\uFF1Aipv6 \u5DF2\u5F00\u542F\u4F46\u672A\u8BBE fake-ip-range6 \u65F6 AAAA \u4E0D\u8D70 fake-ip \u6620\u5C04\uFF0C\u8865\u4E0A\u4E0E TUN inet6 \u540C\u6BB5\u7684\u8303\u56F4\n    ...(options.ipv6 ? { "fake-ip-range6": "fdfe:dcba:9876::1/64" } : {}),\n    "fake-ip-filter-mode": "blacklist",\n    "fake-ip-filter": [\n      "geosite:private", "geosite:category-ntp", "*.lan", "*.local", "localhost",\n      "*.arpa", "*.cn", "geosite:cn", ...fakeIpWhitelist.map((d) => "+." + d),\n      ...customDirectList.map((d) => "+." + d)\n    ],\n    "use-hosts": true, "use-system-hosts": true, "respect-rules": true,\n    "default-nameserver": cnDns,\n    // \u5B89\u5168\u4F18\u5316\uFF1A\u8282\u70B9\u57DF\u540D\u89E3\u6790\u53EA\u8D70\u52A0\u5BC6 DoH\uFF08\u542B IP \u5F62\u5F0F\u515C\u5E95\uFF09\uFF0C\u53BB\u6389\u660E\u6587 53 \u515C\u5E95\u9632\u8282\u70B9\u57DF\u540D\u6CC4\u9732\u7ED9\u8FD0\u8425\u5546\n    "proxy-server-nameserver": cnDoh,\n    // \u5B89\u5168\u4FEE\u590D\uFF1A\u76F4\u8FDE\u51FA\u53E3\u89E3\u6790\u4E5F\u7528\u52A0\u5BC6 DoH\uFF0C\u4E0D\u518D\u6709\u660E\u6587\u67E5\u8BE2\uFF1B\n    // follow-policy \u4FDD\u6301 true\uFF1A\u547D\u4E2D\u4E0B\u65B9 policy \u7684\u57DF\u540D\u4F18\u5148\u6309 policy \u89E3\u6790\n    "direct-nameserver": cnDoh,\n    "direct-nameserver-follow-policy": true,\n    nameserver: [dnsGoogle, dnsCloudflare],\n    "nameserver-policy": {\n      // \u5B89\u5168\u4FEE\u590D\uFF1A\u79C1\u6709/\u5185\u7F51\u57DF\u540D\u8D70\u7CFB\u7EDF\u89E3\u6790\uFF0C\u4E0D\u518D\u53D1\u7ED9\u516C\u7F51 DoH \u6CC4\u9732\u5185\u7F51\u547D\u540D\n      "geosite:private": ["system"],\n      "geosite:cn": cnDoh,\n      ...Object.fromEntries(customDirectList.map((d) => ["+." + d, cnDoh])),\n      // \u81EA\u5B9A\u4E49\u5206\u6D41\u57DF\u540D\u56FA\u5B9A\u8D70\u5883\u5916 DoH\uFF08\u7ECF\u4EE3\u7406\u3001\u52A0\u5BC6\uFF09\u2014\u2014\n      // \u5373\u4F7F\u628A\u67D0\u4E2A\u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u5207\u5230 DIRECT\uFF0C\u89E3\u6790\u4E5F\u4E0D\u4F1A\u843D\u5230\u56FD\u5185 DNS\uFF08\u9632\u6CC4\u9732/\u9632\u6C61\u67D3\uFF09\n      ...Object.fromEntries(customRouteGroups.flatMap((g) => g.domains.map((d) => ["+." + d, [dnsGoogle, dnsCloudflare]]))),\n      // AI \u57DF\u540D\u56FA\u5B9A\u8D70\u5883\u5916 DoH\uFF0C\u9632\u6C61\u67D3\u4E14\u4E0E AI \u51FA\u53E3\u4E00\u81F4\n      ...Object.fromEntries(aiDomainList.map((d) => ["+." + d, [dnsGoogle, dnsCloudflare]])),\n      ...Object.fromEntries(streamDomainList.map((d) => ["+." + d, [dnsGoogle, dnsCloudflare]])),\n      "+.googleapis.com": [dnsGoogle, dnsCloudflare],\n      "+.gstatic.com": [dnsGoogle, dnsCloudflare],\n      // "+.netflix.com": ["5.5.5.5#\u{1F30D} \u603B\u51FA\u53E3"],\n      // "+.nflxvideo.net": ["5.5.5.5#\u{1F30D} \u603B\u51FA\u53E3"],\n      // "+.nflximg.net": ["5.5.5.5#\u{1F30D} \u603B\u51FA\u53E3"],\n      // "+.nflxext.com": ["5.5.5.5#\u{1F30D} \u603B\u51FA\u53E3"],\n    }\n  };\n\n  // ================= 8. \u7B56\u7565\u7EC4 =================\n  const aiRegionGroups = activeRegionGroups.filter((g) => !g.includes("\u9999\u6E2F"));\n  const relayEntry = hasRelay ? ["\u{1F517} \u94FE\u5F0F\u843D\u5730"] : [];\n  const aiSelectList = [\n    aiCascadeName, "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...aiRegionGroups,\n    ...(aiCandidateNodes.length ? aiCandidateNodes : allNormal)\n  ];\n  const appSelectList = ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"];\n  const relayGroups = hasRelay ? [\n    createSelectGroup("\u{1F517} \u94FE\u5F0F\u843D\u5730", relayNodes),\n    // \u4E2D\u8F6C\u7EC4\u9ED8\u8BA4\u9009\u524D\u7F6E\u7EC4=\u4E0D\u8D70\u4E2D\u8F6C\uFF1B\u9009\u514B\u9686\u8282\u70B9\u5219\u524D\u7F6E\u2192\u4E2D\u8F6C\u2192\u843D\u5730\n    createSelectGroup("\u{1F500} \u94FE\u5F0F\u4E2D\u8F6C", ["\u{1F680} \u94FE\u5F0F\u524D\u7F6E", ...transitNodes]),\n    createSelectGroup("\u{1F680} \u94FE\u5F0F\u524D\u7F6E", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", ...activeRegionGroups, ...normalNodes, "DIRECT"])\n  ] : [];\n  config["proxy-groups"] = [\n    // \u5B89\u5168\u4FEE\u590D\uFF1ADNS \u7EC4\u7531\u9690\u85CF url-test \u6539\u4E3A\u53EF\u89C1 select\uFF0C\u9ED8\u8BA4\u8DDF\u968F\u81EA\u52A8\u9009\u62E9\uFF1B\n    // \u624B\u52A8\u628A\u603B\u51FA\u53E3\u5207\u5230\u67D0\u5730\u533A\u65F6\uFF0C\u53EF\u628A DNS \u7EC4\u4E5F\u5207\u5230\u540C\u4E00\u5730\u533A\uFF0C\u4FDD\u8BC1 DNS \u51FA\u53E3\u4E0E\u6D4F\u89C8\u51FA\u53E3\u4E00\u81F4\n    // \u4FEE\u590D\uFF1ADNS \u7EC4\u8865 DIRECT \u515C\u5E95\u9009\u9879\uFF08\u9ED8\u8BA4\u4ECD\u8DDF\u968F\u81EA\u52A8\u9009\u62E9\uFF09\uFF0C\u8282\u70B9\u5168\u6302\u65F6\u53EF\u624B\u52A8\u5207\u76F4\u8FDE DoH \u6062\u590D\u89E3\u6790\n    createSelectGroup("DNS", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", ...activeRegionGroups, ...allNormal, "DIRECT"]),\n    createSelectGroup("\u{1F30D} \u603B\u51FA\u53E3", ["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, "DIRECT"]),\n    createSelectGroup("\u{1F44B} \u624B\u52A8\u5207\u6362", [...relayEntry, ...allNormal]),\n    ...relayGroups,\n    // \u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\uFF1A\u6309\u914D\u7F6E\u6570\u7EC4\u81EA\u52A8\u751F\u6210\u3001\u5E38\u9A7B\u663E\u793A\uFF1B\u9ED8\u8BA4\u8DDF\u968F\u603B\u51FA\u53E3\uFF0C\n    // \u6BCF\u7EC4\u53EF\u72EC\u7ACB\u5207\u6210 \u81EA\u52A8/\u6545\u969C\u8F6C\u79FB/\u624B\u52A8/\u94FE\u5F0F\u843D\u5730/\u5730\u533A/\u5355\u4E2A\u8282\u70B9/\u76F4\u8FDE\uFF1B\u57DF\u540D\u5217\u8868\u4E3A\u7A7A\u7684\u7EC4\u4E0D\u63A5\u7BA1\u4EFB\u4F55\u6D41\u91CF\n    ...customRouteGroups.map((g) =>\n      createSelectGroup(g.name, ["\u{1F30D} \u603B\u51FA\u53E3", "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, ...allNormal, "DIRECT"])\n    ),\n    createTestGroup("\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "url-test", allNormal, false),\n    createTestGroup("\u{1F52F} \u6545\u969C\u8F6C\u79FB", "fallback", allNormal, false),\n    // \u4FEE\u590D\uFF1A\u9ED8\u8BA4 REJECT\uFF0C\u5E7F\u544A\u62E6\u622A\u5F00\u7BB1\u5373\u7528\uFF1B\u60F3\u653E\u884C\u5E7F\u544A\u53EF\u624B\u52A8\u5207 DIRECT\n    createSelectGroup("\u{1F3AC} \u89C6\u9891\u5E7F\u544A", ["REJECT", "DIRECT"]),\n    // \u6D41\u5A92\u4F53\u89E3\u9501\u63A2\u6D4B\uFF08\u7701\u7535\u7248\uFF09\uFF1A\u9690\u85CF url-test \u7EC4\uFF0Clazy \u4EC5\u770B\u89C6\u9891\u65F6\u63A2\u6D4B\uFF1B\u540D\u5355\u5728\u9876\u90E8 streamProbeGroups\n    // \u72B6\u6001\u7801\u5224\u65AD\u4E3A\u8FD1\u4F3C\u89E3\u9501\u68C0\u6D4B\uFF08Disney 403 \u8F83\u51C6\uFF0CNetflix \u4E3A\u53EF\u8FBE\u6027\u8FD1\u4F3C\uFF09\uFF0C\u4E0D\u4FDD\u8BC1\u89E3\u9501\n    ...streamProbeGroups.map((g) => createTestGroup(g.name, "url-test", [...relayNodes, ...allNormal], true,\n      g.url, { "max-failed-times": 3, lazy: options.healthLazy, tolerance: 100 })),\n    createSelectGroup("\u{1F3A5} \u6D41\u5A92\u4F53", [...streamProbeGroups.map((g) => g.name), ...appSelectList]),\n    aiCascadeGroup,\n    createSelectGroup("\u{1F916} \u667A\u80FD AI", aiSelectList),\n    createSelectGroup("\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C", ["\u{1F30D} \u603B\u51FA\u53E3", "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", ...relayEntry, ...activeRegionGroups, "DIRECT"]),\n    ...regionGroupObjects\n  ];\n\n  // \u4FEE\u590D\uFF1A\u8BA2\u9605\u53EA\u7528 proxy-providers \u63D0\u4F9B\u8282\u70B9\u65F6\uFF0C\u539F\u903B\u8F91\u4F1A\u628A\u8282\u70B9\u5168\u90E8\u4E22\u5F03\u3001\u53EA\u5269 DIRECT\u3002\n  // \u6B64\u65F6\u7ED9\u6838\u5FC3\u7EC4\u6302 use \u5F15\u7528 provider \u8282\u70B9\uFF08\u5730\u533A/AI \u5206\u7EC4\u65E0\u6CD5\u9884\u77E5 provider \u8282\u70B9\u540D\uFF0C\u4E0D\u53C2\u4E0E\uFF09\uFF1B\n  // proxies \u4E0E providers \u5E76\u5B58\u65F6\u4E0D\u6302 use\uFF0C\u907F\u514D provider \u91CC\u7684\u4FE1\u606F\u8282\u70B9/\u91CD\u540D\u8282\u70B9\u6C61\u67D3\u5206\u7EC4\u3002\n  {\n    const providerNames = (config["proxy-providers"] && typeof config["proxy-providers"] === "object")\n      ? Object.keys(config["proxy-providers"]) : [];\n    if (providerNames.length && !validProxies.length) {\n      config["proxy-groups"].forEach((g) => {\n        if (["\u267B\uFE0F \u81EA\u52A8\u9009\u62E9", "\u{1F52F} \u6545\u969C\u8F6C\u79FB", "\u{1F44B} \u624B\u52A8\u5207\u6362", "\u{1F30D} \u603B\u51FA\u53E3", "DNS"].includes(g.name)) {\n          g.use = providerNames;\n        }\n        // \u81EA\u52A8/\u6545\u969C\u7EC4\u6062\u590D\u4E3A\u6D4B\u901F\u7C7B\u578B\uFF08\u6210\u5458\u6765\u81EA provider\uFF0C\u4E0D\u518D\u662F\u7EAF DIRECT\uFF09\n        if (g.name === "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9" || g.name === "\u{1F52F} \u6545\u969C\u8F6C\u79FB") {\n          g.type = g.name === "\u267B\uFE0F \u81EA\u52A8\u9009\u62E9" ? "url-test" : "fallback";\n          g.url = generalTestUrl;\n          g.interval = options.healthInterval;\n          g["expected-status"] = "200-299";\n          if (g.type === "url-test") g.tolerance = options.urlTestTolerance;\n        }\n      });\n    }\n  }\n\n  // ================= 9. \u89C4\u5219\u96C6 =================\n  const geositeBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/";\n  const geoipBase = "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/";\n  const mrs = (base, file, behavior) => ({\n    type: "http", format: "mrs", behavior,\n    url: base + file + ".mrs", path: "./ruleset/" + file + ".mrs", interval: options.ruleSetInterval,\n    // \u89C4\u5219\u96C6\u7ECF\u603B\u51FA\u53E3\u4E0B\u8F7D\uFF0C\u907F\u514D jsdelivr \u76F4\u8FDE\u88AB\u5899/\u6C61\u67D3\u5BFC\u81F4\u66F4\u65B0\u5931\u8D25\uFF1B\u5DF2\u6709\u7F13\u5B58\u65F6\u4E0B\u8F7D\u5931\u8D25\u4E0D\u5F71\u54CD\u73B0\u6709\u89C4\u5219\n    proxy: "\u{1F30D} \u603B\u51FA\u53E3"\n  });\n  config["rule-providers"] = Object.fromEntries(ruleProviders.map((r) => [\n    r.name, mrs(r.type === "geoip" ? geoipBase : geositeBase, r.file, r.type === "geoip" ? "ipcidr" : "domain")\n  ]));\n\n  // ================= 10. \u89C4\u5219 =================\n  config["rules"] = [\n    // \u4FEE\u590D\uFF1A\u79C1\u7F51/\u73AF\u56DE\u76F4\u8FDE\u6392\u5728\u7AEF\u53E3\u62E6\u622A\u4E4B\u524D\uFF0C\u5C40\u57DF\u7F51 DoT/STUN/QUIC\uFF08\u5982 NAS\u3001\u672C\u5730 DNS\uFF09\u4E0D\u518D\u88AB\u8BEF\u62E6\n    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",\n    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",\n    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",\n    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",\n    "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve",\n    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",\n    "IP-CIDR6,::1/128,DIRECT,no-resolve",\n    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",\n    "IP-CIDR6,fe80::/10,DIRECT,no-resolve",\n    "DOMAIN-SUFFIX,local,DIRECT",\n    "DOMAIN-SUFFIX,lan,DIRECT",\n    "DOMAIN-SUFFIX,home.arpa,DIRECT",\n    "DST-PORT,123,DIRECT", // NTP \u6821\u65F6\u76F4\u8FDE\n    // \u5B89\u5168\u4FEE\u590D\uFF1ADoT\uFF08853\uFF09\u4E00\u5E76\u62E6\u622A\uFF0C\u9632\u6B62\u5E94\u7528\u81EA\u5E26 DoT \u76F4\u8FDE\u7ED5\u8FC7\u672C\u5730 DNS\n    "DST-PORT,853,REJECT-DROP",\n    // QUIC\uFF08UDP 443\uFF09\u62E6\u622A\uFF1A\u4EC5\u5F53\u8BA2\u9605\u5168\u662F TCP \u7CFB\u8282\u70B9\u65F6\u542F\u7528\uFF0C\u5F3A\u5236\u56DE\u843D TCP/TLS\u3001\u5206\u6D41\u6307\u7EB9\u7EDF\u4E00\uFF1B\n    // \u8BA2\u9605\u542B Hysteria/Hysteria2/TUIC\uFF08UDP \u7CFB\uFF09\u8282\u70B9\u65F6\u81EA\u52A8\u8DF3\u8FC7\uFF0C\u9632\u6B62\u65AD\u8282\u70B9\u3002\n    // \u4E0D\u60F3\u8981 QUIC \u62E6\u622A\u65F6\u76F4\u63A5\u5220\u9664\u4E0B\u9762\u8FD9\u4E00\u884C\u5373\u53EF\n    ...(hasUdpNodes ? [] : ["AND,((NETWORK,udp),(DST-PORT,443)),REJECT-DROP"]),\n    // WebRTC\uFF1ASTUN \u7AEF\u53E3\u9759\u9ED8\u4E22\u5F03\uFF08REJECT-DROP \u4E0D\u56DE ICMP/RST\uFF0C\u63A2\u6D4B\u65B9\u66F4\u96BE\u611F\u77E5\u4EE3\u7406\u5B58\u5728\uFF09\n    "DST-PORT,3478,REJECT-DROP",\n    "DST-PORT,5349,REJECT-DROP",\n    "DST-PORT,19302-19309,REJECT-DROP",\n    // \u57DF\u540D\u62E6\u622A(\u5197\u4F59\u4FDD\u9669,\u8986\u76D6 Google/Cloudflare \u5E38\u7528 STUN)\uFF0C\u540D\u5355\u5728\u9876\u90E8 stunDomainList\n    ...stunDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",REJECT-DROP"),\n    "DOMAIN-REGEX,^stun[0-9]*\\\\.,REJECT-DROP",\n    "DOMAIN-REGEX,^turn[0-9]*\\\\.,REJECT-DROP",\n    // \u62E6\u622A\u6D4F\u89C8\u5668/\u5E94\u7528\u81EA\u5E26 DoH\uFF0C\u5F3A\u5236\u56DE\u843D\u672C\u5730 DNS\uFF08\u9632 DNS \u6CC4\u9732/\u7ED5\u8FC7\u5206\u6D41\uFF09\uFF1BREJECT \u5FEB\u901F\u5931\u8D25\u907F\u514D\u7B49\u8D85\u65F6\n    ...dohBlockList.map((d) => "DOMAIN," + d + ",REJECT"),\n    "DOMAIN-SUFFIX,dns.mullvad.net,REJECT",\n\n    // \u5E7F\u544A\u767D\u540D\u5355\u4F18\u5148\u653E\u884C\uFF08\u9632\u8BEF\u4F24\u5361\u89C6\u9891\uFF09\uFF0C\u5176\u4F59\u5E7F\u544A\u89C4\u5219\u6392\u5728\u81EA\u5B9A\u4E49\u76F4\u8FDE\u4E4B\u524D\n    ...adWhitelist.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),\n    "RULE-SET,ADS,\u{1F3AC} \u89C6\u9891\u5E7F\u544A",\n    ...customDirectList.map((d) => "DOMAIN-SUFFIX," + d + ",DIRECT"),\n    // \u56FD\u5185\u76F4\u8FDE\u89C4\u5219\u63D0\u524D\uFF0C\u907F\u514D\u56FD\u5185\u97F3\u89C6\u9891\u57DF\u540D\u88AB STREAM \u622A\u80E1\n    // \u53D6\u820D\u8BF4\u660E\uFF1Afake-ip \u4E0B\u672B\u5C3E GEOIP,CN,no-resolve \u5BF9\u57DF\u540D\u8FDE\u63A5\u57FA\u672C\u4E0D\u751F\u6548\uFF0C\n    // geosite \u672A\u6536\u5F55\u7684\u56FD\u5185\u957F\u5C3E\u57DF\u540D\u4F1A\u8D70"\u6F0F\u7F51\u4E4B\u9C7C"\uFF0C\u9700\u8981\u65F6\u5F80 customDirectList \u8865\u57DF\u540D\n    "GEOSITE,cn,DIRECT",\n    "DOMAIN-SUFFIX,cn,DIRECT",\n    "RULE-SET,CN_IP,DIRECT,no-resolve",\n    // AI \u57DF\u540D\u5217\u8868\uFF08\u9876\u90E8 aiDomainList \u624B\u52A8\u7EF4\u62A4\uFF09+ AI \u89C4\u5219\u96C6\u515C\u5E95\n    ...aiDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",\u{1F916} \u667A\u80FD AI"),\n    "RULE-SET,AI,\u{1F916} \u667A\u80FD AI",\n    // \u81EA\u5B9A\u4E49\u5206\u6D41\uFF1A\u653E\u5728 AI \u89C4\u5219\u4E4B\u540E\u3001\u6D41\u5A92\u4F53\u4E4B\u524D\u3002\n    // AI \u5B50\u57DF\u540D\uFF08gemini/aistudio/notebooklm \u7B49\uFF09\u5148\u88AB AI \u89C4\u5219\u547D\u4E2D\uFF0C\u4ECD\u8D70\u667A\u80FD AI\uFF1B\n    // \u5404\u5206\u6D41\u7EC4\u6309\u6570\u7EC4\u987A\u5E8F\u751F\u6210\u89C4\u5219\uFF0C\u540C\u4E00\u57DF\u540D\u51FA\u73B0\u5728\u591A\u4E2A\u7EC4\u65F6\u6392\u524D\u7684\u7EC4\u4F18\u5148\n    ...customRouteGroups.flatMap((g) => g.domains.map((d) => "DOMAIN-SUFFIX," + d + "," + g.name)),\n    // \u6D41\u5A92\u4F53\u57DF\u540D\u5217\u8868\uFF08\u9876\u90E8 streamDomainList \u624B\u52A8\u7EF4\u62A4\uFF09+ geosite/\u89C4\u5219\u96C6\u515C\u5E95\n    "GEOSITE,twitter,\u{1F3A5} \u6D41\u5A92\u4F53",\n    "GEOSITE,youtube,\u{1F3A5} \u6D41\u5A92\u4F53",\n    ...streamDomainList.map((d) => "DOMAIN-SUFFIX," + d + ",\u{1F3A5} \u6D41\u5A92\u4F53"),\n    "RULE-SET,STREAM,\u{1F3A5} \u6D41\u5A92\u4F53",\n    // Telegram \u57DF\u540D\u5728\u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u91CC\uFF1Bgeosite \u4E0E IP \u6BB5\uFF08TG \u76F4\u8FDE IP \u8FDE\u63A5\uFF09\u6307\u5411\u540C\u4E00\u7EC4\n    "GEOSITE,telegram,\u{1F3AF} Telegram \u5206\u6D41",\n    "RULE-SET,TELEGRAM_IP,\u{1F3AF} Telegram \u5206\u6D41,no-resolve",\n    // GitHub \u57DF\u540D\u5728\u81EA\u5B9A\u4E49\u5206\u6D41\u7EC4\u91CC\uFF1Bgeosite \u515C\u5E95\u6307\u5411\u540C\u4E00\u7EC4\n    "GEOSITE,github,\u{1F3AF} GitHub \u5206\u6D41",\n    "GEOIP,CN,DIRECT,no-resolve",\n    "MATCH,\u{1F41F} \u6F0F\u7F51\u4E4B\u9C7C"\n  ];\n  return config;\n};\n';

// src/index.js
var main = new Function(override_default + "\nreturn main;")();
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.TOKEN || url.searchParams.get("token") !== env.TOKEN) {
      return new Response("unauthorized", { status: 401 });
    }
    if (!env.SUB_URL) return new Response("SUB_URL not set", { status: 500 });
    const upstream = await fetch(env.SUB_URL, {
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
