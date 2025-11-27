import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getRoot() {
    return {
      message: 'Welcome to Bookhouse API',
      status: 'ok',
    };
  }
}
