# SPDX-FileCopyrightText: 2025-2026 simplyblock GmbH
# SPDX-License-Identifier: LicenseRef-simplyblock-Proprietary

import jinja2
import yaml
import sys
import re
import os

def is_parameter(item):
    return item["name"].startswith("--") or item["name"].startswith("-")


def select_arguments(items):
    arguments = []
    for item in items:
        if not is_parameter(item):
            arguments.append(item)
    return arguments


def select_parameters(items):
    parameters = []
    for item in items:
        if is_parameter(item):
            parameters.append(item)
    return parameters


def no_newlines(text):
    return re.sub("\n", "", text)


def trim(text):
    return text.rstrip()


def required(item):
    if not is_parameter(item):
        return True
    return item.get('required', False)


def argument_type(item):
    if "action" in item:
        return "marker"

    spec = item["type"]
    if isinstance(spec, dict) and ((regex := spec.get('regex')) is not None):
        return f"regex({regex})"

    if isinstance(spec, dict) and ((size := spec.get('size')) is not None):
        min = "utils.parse_size('{}')".format(size['min']) if 'min' in size else ''
        max = "utils.parse_size('{}')".format(size['max']) if 'max' in size else ''
        return f"size({min}..{max})"

    if isinstance(spec, dict) and ((range := spec.get('range')) is not None):
        return f"range({range['min']}..{range['max']})"

    if spec == 'size':
        return "size"
    elif spec == "str":
        return "string"
    elif spec == "bool":
        return "boolean"
    elif spec == "int":
        return "integer"

    return "unknown"



def arg_value(item):
    name = item["name"].lower()
    if name.startswith("--"):
        raise f"Parameter cannot be used as argument: {name}"
    return f"<{name.replace('-', '_').upper()}>"


def param_value(item):
    if "action" in item:
        action = item["action"]
        if action == "store_true" or action == "store_false":
            return ""

    name = item["name"].lower()
    if name.startswith("--"):
        name = name[2:]
    if name.startswith("-"):
        name = name[1:]
    return f"=<{name.replace('-', '_').upper()}>"


def get_description(item):
    if "description" in item:
        return item["description"]
    elif "usage" in item:
        return no_newlines(item["usage"])
    elif "help" in item:
        return no_newlines(item["help"])
    else:
        return "<missing documentation>"


base_path = sys.argv[1]
reference_file = f"{base_path}/scripts/sbcli-repo/simplyblock_cli/cli-reference.yaml"
if os.path.exists(f"{base_path}/scripts/sbcli-repo/cli-reference.yaml"):
    reference_file = f"{base_path}/scripts/sbcli-repo/cli-reference.yaml"

with open(reference_file) as stream:
    try:
        reference = yaml.safe_load(stream)

        for command in reference["commands"]:
            for subcommand in command["subcommands"]:
                if "arguments" in subcommand:
                    arguments = select_arguments(subcommand["arguments"])
                    parameters = select_parameters(subcommand["arguments"])
                    subcommand["arguments"] = arguments
                    subcommand["parameters"] = parameters

            templateLoader = jinja2.FileSystemLoader(searchpath=f"{base_path}/scripts/templates/")
            environment = jinja2.Environment(loader=templateLoader)

            environment.filters["trim"] = trim
            environment.filters["argument_type"] = argument_type
            environment.filters["arg_value"] = arg_value
            environment.filters["param_value"] = param_value
            environment.filters["required"] = required
            environment.filters["get_description"] = get_description

            context = {"command": command}
            with open(f"{base_path}/mkdocs.yml") as stream2:
                yaml.add_constructor(u"tag:yaml.org,2002:python/name:material.extensions.emoji.twemoji", lambda loader, node: node.value, Loader=yaml.SafeLoader)
                yaml.add_constructor(u"tag:yaml.org,2002:python/name:material.extensions.emoji.to_svg", lambda loader, node: node.value, Loader=yaml.SafeLoader)
                config = yaml.safe_load(stream2)
                context["variables"] = config["extra"]

            template = environment.get_template("cli-reference-group.jinja2")
            output = template.render(context)
            with open(f"{base_path}/docs/reference/cli/{command['name']}.md", "t+w") as target:
                target.write(output)

    except yaml.YAMLError as exc:
        print(exc)
