import os
import re

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # Fix asyncHandler import path
    content = re.sub(r'import \{ asyncHandler \} from \'.*?/core/(utils/async-handler\.util|handlers/async\.handler)\';', 
                     lambda m: f"import {{ asyncHandler }} from '{"../" * (filepath.count("/") - 3)}core/handlers/async.handler';", content.replace("\\", "/"))

    # Fix auth middleware import path
    content = re.sub(r'import \{ authenticate(.*?)\} from \'.*?/core/middlewares/auth\.middleware\';', 
                     lambda m: f"import {{ authenticate{m.group(1)}}} from '{"../" * (filepath.count("/") - 3)}middlewares/auth.middleware';", content.replace("\\", "/"))

    # Fix validation middleware import path
    content = re.sub(r'import \{ validateRequest \} from \'.*?/core/middlewares/validation\.middleware\';', 
                     lambda m: f"import {{ validateRequest }} from '{"../" * (filepath.count("/") - 3)}middlewares/validation.middleware';", content.replace("\\", "/"))

    # Fix sendSuccess to successResponse
    content = content.replace('import { sendSuccess } from ', 'import { successResponse } from ')
    content = re.sub(r'\'../../core/utils/response.util\'', "'../../core/response/response.handler'", content)
    content = re.sub(r'\'../../../core/utils/response.util\'', "'../../../core/response/response.handler'", content)

    # Convert sendSuccess(res, { ... }) to successResponse({ res, ... })
    content = re.sub(r'sendSuccess\(\s*res\s*,\s*\{', 'successResponse({ res, ', content)

    if original != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed {filepath}")

for root, _, files in os.walk('src'):
    for file in files:
        if file.endswith('.ts'):
            fix_file(os.path.join(root, file).replace("\\", "/"))
