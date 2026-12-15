import { ApiBody, ApiExtraModels, ApiOperation, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { Body, Controller, Patch, ValidationPipe } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Auth } from '../auth/roles.decorator.js';
import { UpdateEmployerDto, UpdateStudentDto } from './dto/update-me.dto.js';
import { UsersService } from './users.service.js';

/** Unlike the global pipe, unknown fields (the other role's part of the form) are dropped, not rejected */
const roleFormPipe = new ValidationPipe({ whitelist: true, transform: true });

@ApiTags('Users')
@ApiExtraModels(UpdateStudentDto, UpdateEmployerDto)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Patch('me')
  @ApiOperation({
    summary: 'Update own profile (student) or company (employer)',
    description:
      'Send the whole form: the server keeps only the fields of your role. Empty optional fields (avatarUrl, phone, githubUrl, website) are cleared.',
  })
  @ApiBody({ schema: { oneOf: [{ $ref: getSchemaPath(UpdateStudentDto) }, { $ref: getSchemaPath(UpdateEmployerDto) }] } })
  @Auth('STUDENT', 'EMPLOYER')
  async updateMe(@CurrentUser() user: AuthUser, @Body() body: Record<string, unknown>) {
    const metatype = user.role === 'STUDENT' ? UpdateStudentDto : UpdateEmployerDto;
    const dto = await roleFormPipe.transform(body, { type: 'body', metatype });
    return this.users.updateMe(user, dto);
  }
}
