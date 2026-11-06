const { StyleSheet } = require("react-native");

function flattenStylesDeep(node) {
  if (!node || typeof node !== "object") return node;
  if (Array.isArray(node)) {
    return node.map(flattenStylesDeep);
  }

  const newNode = Object.assign({}, node);
  if (node.$$typeof) {
    newNode.$$typeof = node.$$typeof;
  }

  if (newNode.props) {
    newNode.props = Object.assign({}, newNode.props);
    if (newNode.props.style !== undefined) {
      newNode.props.style = StyleSheet.flatten(newNode.props.style);
    }
    if (newNode.props.contentContainerStyle !== undefined) {
      newNode.props.contentContainerStyle = StyleSheet.flatten(newNode.props.contentContainerStyle);
    }
  }

  if (newNode.children) {
    newNode.children = newNode.children.map(flattenStylesDeep);
  }

  return newNode;
}

module.exports = {
  test(val) {
    return (
      val &&
      typeof val === "object" &&
      val.$$typeof === Symbol.for("react.test.json") &&
      !val._isStyleNormalized
    );
  },
  serialize(val, config, indentation, depth, refs, printer) {
    const normalized = flattenStylesDeep(val);
    Object.defineProperty(normalized, "_isStyleNormalized", {
      value: true,
      enumerable: false,
    });
    return printer(normalized, config, indentation, depth, refs);
  },
  flattenStylesDeep,
};
