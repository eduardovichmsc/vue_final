import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OPTIONS } from '../common/constants.js';

@ApiTags('Options')
@Controller('options')
export class OptionsController {
  @Get()
  @ApiOperation({ summary: 'Select lists for the client: formats, fields, cities, sorts, application statuses' })
  options() {
    return OPTIONS;
  }
}
